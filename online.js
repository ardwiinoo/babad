// Mode online: satu peta Jawa untuk semua pemain. Tanpa dependency.
// Semua angka (hasil panen, biaya, timer, perang) dihitung di server, browser hanya mengirim perintah.
const { createHash, randomBytes } = require("node:crypto");
const fs = require("node:fs");
const { join } = require("node:path");

const DATA_DIR = process.env.DATA_DIR || join(__dirname, "data");
const FILE = join(DATA_DIR, "dunia.json");
// CEPAT=10 membuat semua timer 10x lebih cepat, untuk mencoba.
const CEPAT = Math.max(0.1, Number(process.env.CEPAT) || 1);
const MAKS_PEMAIN = 500;

const WILAYAH = { barat: [60, 330], tengah: [370, 660], timur: [700, 940] };
const BANGUNAN = {
  keraton: { n: "Keraton", ket: "Batas level bangunan lain", biaya: [200, 250, 120] },
  sawah: { n: "Sawah", ket: "Menghasilkan beras", biaya: [40, 120, 20] },
  hutan: { n: "Penebangan", ket: "Menghasilkan kayu", biaya: [100, 50, 20] },
  tambang: { n: "Tambang", ket: "Menghasilkan emas", biaya: [100, 150, 0] },
  gudang: { n: "Lumbung", ket: "Daya tampung dan harta yang aman dari jarahan", biaya: [80, 150, 30] },
  benteng: { n: "Benteng", ket: "Memperkuat pertahanan", biaya: [60, 200, 80] },
  barak: { n: "Barak", ket: "Jumlah pasukan maksimal", biaya: [100, 160, 40] },
};
// biaya: [beras, kayu, emas]
const PASUKAN = {
  tombak: { n: "Tombak", serang: 10, tahan: 14, angkut: 14, biaya: [30, 20, 0], detik: 4, menang: "kuda" },
  panah: { n: "Pemanah", serang: 13, tahan: 9, angkut: 10, biaya: [25, 40, 5], detik: 5, menang: "tombak" },
  kuda: { n: "Berkuda", serang: 18, tahan: 12, angkut: 24, biaya: [60, 20, 25], detik: 8, menang: "panah" },
  gajah: { n: "Gajah", serang: 50, tahan: 45, angkut: 40, biaya: [150, 80, 90], detik: 20, menang: null },
};
const SARANG = [
  { id: "r1", n: "Sarang Rampok Alas Roban", x: 345, y: 190, kuat: 8 },
  { id: "r2", n: "Gerombolan Gunung Lawu", x: 610, y: 215, kuat: 25 },
  { id: "r3", n: "Bajak Laut Ujung Galuh", x: 800, y: 185, kuat: 60 },
];

let dunia = { pemain: {}, pasukanJalan: [], chat: [], sarang: {}, urut: 1 };
let kotor = false;
let bisaSimpan = true;
try {
  dunia = { ...dunia, ...JSON.parse(fs.readFileSync(FILE, "utf8")) };
} catch (e) {
  if (e.code !== "ENOENT") {
    // Jangan menimpa data yang tidak terbaca.
    console.error("Data dunia rusak, server dihentikan:", e.message);
    process.exit(1);
  }
}

function simpan() {
  if (!kotor || !bisaSimpan) return;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(FILE + ".tmp", JSON.stringify(dunia), { mode: 0o600 });
    fs.renameSync(FILE + ".tmp", FILE);
    kotor = false;
  } catch (e) {
    bisaSimpan = false;
    console.error(`PERINGATAN: ${DATA_DIR} tidak bisa ditulis (${e.code}). Dunia online hanya di memori dan hilang saat restart.`);
  }
}
// Dicoba sekali saat start, supaya ketahuan dari awal kalau foldernya hanya-baca.
kotor = true;
simpan();

const sekarang = () => Date.now();
const lama = (detik) => (detik * 1000) / CEPAT;
const hash = (s) => createHash("sha256").update(s).digest("hex");
const acak = (a, b) => a + Math.random() * (b - a);
const kosong = () => Object.fromEntries(Object.keys(PASUKAN).map((k) => [k, 0]));

const kapasitas = (p) => 600 + p.bangunan.gudang * 700;
const aman = (p) => 150 + p.bangunan.gudang * 150;
const laju = (p) => [2 + p.bangunan.sawah * 2, 2 + p.bangunan.hutan * 2, 0.5 + p.bangunan.tambang];
const batasPasukan = (p) => 20 + p.bangunan.barak * 20;
const jumlah = (t) => Object.values(t).reduce((a, b) => a + b, 0);
const kuasa = (p) =>
  Object.values(p.bangunan).reduce((a, b) => a + b, 0) * 20 +
  Object.entries(p.pasukan).reduce((a, [k, n]) => a + n * PASUKAN[k].serang, 0);
const biayaNaik = (k, level) => BANGUNAN[k].biaya.map((v) => Math.round(v * Math.pow(1.6, level)));

function panen(p, t = sekarang()) {
  const detik = Math.max(0, ((t - p.dihitung) / 1000) * CEPAT);
  const l = laju(p);
  for (let i = 0; i < 3; i++) {
    const maks = Math.max(kapasitas(p), p.res[i]); // jarahan boleh melebihi lumbung
    p.res[i] = Math.min(maks, p.res[i] + (l[i] * detik) / 5);
  }
  p.dihitung = t;
}

function lapor(p, teks) {
  p.laporan.unshift({ t: sekarang(), teks });
  p.laporan.length = Math.min(p.laporan.length, 20);
}

// Semua pasukan milik seorang pemain, di rumah dan di jalan.
const total = (p) =>
  jumlah(p.pasukan) +
  dunia.pasukanJalan.filter((j) => j.dari === p.id).reduce((a, j) => a + jumlah(j.pasukan), 0);

function perang(serang, bertahan, bonusTahan) {
  const jml = jumlah(bertahan) || 1;
  let a = 0;
  for (const [k, n] of Object.entries(serang)) {
    const lawan = PASUKAN[k].menang;
    a += n * PASUKAN[k].serang * (1 + (lawan ? (0.5 * (bertahan[lawan] || 0)) / jml : 0));
  }
  let d = 0;
  for (const [k, n] of Object.entries(bertahan)) d += n * PASUKAN[k].tahan;
  d = d * bonusTahan + 30 * (bonusTahan - 1) * 10;
  a *= acak(0.9, 1.1);
  const menang = a > d;
  const rasio = Math.min(a, d) / (Math.max(a, d) || 1);
  return { menang, rugiA: menang ? rasio * 0.6 : 0.7, rugiD: menang ? 0.5 : rasio * 0.4 };
}

function kurangi(t, bagian) {
  let hilang = 0;
  for (const k of Object.keys(t)) {
    const x = Math.round(t[k] * bagian);
    t[k] -= x;
    hilang += x;
  }
  return hilang;
}

function sampai(j) {
  const p = dunia.pemain[j.dari];
  if (!p) return;
  if (j.pulang) {
    panen(p, j.tiba);
    for (const [k, n] of Object.entries(j.pasukan)) p.pasukan[k] += n;
    for (let i = 0; i < 3; i++) p.res[i] += j.jarah[i];
    return;
  }
  const pulang = (jarah) => {
    if (!jumlah(j.pasukan)) return;
    const jarak = j.tiba - j.mulai;
    dunia.pasukanJalan.push({ ...j, id: dunia.urut++, pulang: true, jarah, mulai: j.tiba, tiba: j.tiba + jarak });
  };
  const angkut = () => Object.entries(j.pasukan).reduce((a, [k, n]) => a + n * PASUKAN[k].angkut, 0);

  const sarang = SARANG.find((s) => s.id === j.ke);
  if (sarang) {
    const penjaga = { tombak: Math.round(sarang.kuat * 0.6), panah: Math.round(sarang.kuat * 0.4), kuda: 0, gajah: 0 };
    const h = perang(j.pasukan, penjaga, 1);
    const hilang = kurangi(j.pasukan, h.rugiA);
    let jarah = [0, 0, 0];
    if (h.menang) {
      const b = Math.min(1, angkut() / (sarang.kuat * 14));
      jarah = [sarang.kuat * 6, sarang.kuat * 5, sarang.kuat * 3].map((v) => Math.round(v * b));
      dunia.sarang[sarang.id] = j.tiba + lama(120);
    }
    lapor(p, `${h.menang ? "Menang" : "Kalah"} di ${sarang.n}. Gugur ${hilang}. Jarahan ${jarah.join("/")}.`);
    return pulang(jarah);
  }

  const m = dunia.pemain[j.ke];
  if (!m) return pulang([0, 0, 0]);
  panen(m, j.tiba);
  if (m.perisai > j.tiba) {
    lapor(p, `${m.kerajaan} sedang dilindungi perisai. Pasukan pulang.`);
    return pulang([0, 0, 0]);
  }
  const h = perang(j.pasukan, m.pasukan, 1 + m.bangunan.benteng * 0.15);
  const rugiA = kurangi(j.pasukan, h.rugiA);
  const rugiD = kurangi(m.pasukan, h.rugiD);
  const jarah = [0, 0, 0];
  if (h.menang && jumlah(j.pasukan)) {
    const bisa = m.res.map((v) => Math.max(0, v - aman(m)) * 0.5);
    const b = Math.min(1, angkut() / (bisa[0] + bisa[1] + bisa[2] || 1));
    for (let i = 0; i < 3; i++) {
      jarah[i] = Math.floor(bisa[i] * b);
      m.res[i] -= jarah[i];
    }
    m.perisai = j.tiba + lama(900);
  }
  lapor(p, `${h.menang ? "Menang" : "Kalah"} menyerang ${m.kerajaan}. Gugur ${rugiA}, musuh ${rugiD}. Jarahan ${jarah.join("/")}.`);
  lapor(m, `${p.kerajaan} menyerang! ${h.menang ? "Pertahanan jebol" : "Serangan dipukul mundur"}. Gugur ${rugiD}. Dirampas ${jarah.join("/")}.`);
  pulang(jarah);
}

function detak() {
  const t = sekarang();
  for (const p of Object.values(dunia.pemain)) {
    if (p.proyek && p.proyek.selesai <= t) {
      panen(p, p.proyek.selesai);
      p.bangunan[p.proyek.k]++;
      lapor(p, `${BANGUNAN[p.proyek.k].n} naik ke level ${p.bangunan[p.proyek.k]}.`);
      p.proyek = null;
      kotor = true;
    }
    if (p.latih && p.latih.selesai <= t) {
      p.pasukan[p.latih.k] += p.latih.n;
      p.latih = null;
      kotor = true;
    }
  }
  const tiba = dunia.pasukanJalan.filter((j) => j.tiba <= t).sort((a, b) => a.tiba - b.tiba);
  if (tiba.length) {
    dunia.pasukanJalan = dunia.pasukanJalan.filter((j) => j.tiba > t);
    tiba.forEach(sampai);
    kotor = true;
  }
}
setInterval(detak, 500).unref();
setInterval(simpan, 5000).unref();

class Tolak extends Error {
  constructor(pesan, status = 400) {
    super(pesan);
    this.status = status;
  }
}

const rapikan = (s, maks) =>
  String(s ?? "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, "").replace(/\s+/g, " ").trim().slice(0, maks);
function bulat(v) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0 || n > 10000) throw new Tolak("Jumlah tidak valid");
  return n;
}
function bayar(p, biaya) {
  if (biaya.some((v, i) => p.res[i] < v)) throw new Tolak("Sumber daya belum cukup");
  biaya.forEach((v, i) => (p.res[i] -= v));
}

// Pembatas sederhana per kunci: paling banyak `maks` kali per `detik`.
const hitungan = new Map();
function batasi(kunci, maks, detik) {
  const t = sekarang();
  let h = hitungan.get(kunci);
  if (!h || h.sampai < t) hitungan.set(kunci, (h = { n: 0, sampai: t + detik * 1000 }));
  if (++h.n > maks) throw new Tolak("Terlalu cepat, tunggu sebentar", 429);
}
setInterval(() => {
  for (const [k, h] of hitungan) if (h.sampai < sekarang()) hitungan.delete(k);
}, 60000).unref();

const perintah = {
  naik(p, { bangunan }) {
    if (!Object.hasOwn(BANGUNAN, bangunan)) throw new Tolak("Bangunan tidak dikenal");
    if (p.proyek) throw new Tolak("Tukang masih sibuk");
    const level = p.bangunan[bangunan];
    if (level >= 10) throw new Tolak("Sudah level tertinggi");
    if (bangunan !== "keraton" && level >= p.bangunan.keraton + 1) throw new Tolak("Naikkan Keraton dulu");
    bayar(p, biayaNaik(bangunan, level));
    p.proyek = { k: bangunan, mulai: sekarang(), selesai: sekarang() + lama(20 * Math.pow(1.7, level)) };
  },
  latih(p, { jenis, n }) {
    if (!Object.hasOwn(PASUKAN, jenis)) throw new Tolak("Pasukan tidak dikenal");
    n = bulat(n);
    if (!n) throw new Tolak("Jumlah tidak valid");
    if (p.latih) throw new Tolak("Barak masih melatih");
    if (total(p) + n > batasPasukan(p)) throw new Tolak("Barak penuh, naikkan Barak");
    bayar(p, PASUKAN[jenis].biaya.map((v) => v * n));
    p.latih = { k: jenis, n, mulai: sekarang(), selesai: sekarang() + lama(PASUKAN[jenis].detik * n) };
  },
  serang(p, { target, pasukan }) {
    const sarang = SARANG.find((s) => s.id === target);
    const m = Object.hasOwn(dunia.pemain, target) ? dunia.pemain[target] : null;
    if (!sarang && !m) throw new Tolak("Target tidak ditemukan");
    if (m === p) throw new Tolak("Itu kerajaanmu sendiri");
    if (m && m.perisai > sekarang()) throw new Tolak("Target masih dilindungi perisai");
    if (sarang && dunia.sarang[sarang.id] > sekarang()) throw new Tolak("Sarang itu baru saja dibersihkan");
    if (dunia.pasukanJalan.filter((j) => j.dari === p.id).length >= 3) throw new Tolak("Maksimal 3 barisan di jalan");
    const kirim = kosong();
    for (const k of Object.keys(PASUKAN)) {
      kirim[k] = bulat(pasukan?.[k] ?? 0);
      if (kirim[k] > p.pasukan[k]) throw new Tolak("Pasukan tidak cukup");
    }
    if (!jumlah(kirim)) throw new Tolak("Pilih pasukan dulu");
    for (const k of Object.keys(PASUKAN)) p.pasukan[k] -= kirim[k];
    const tuju = sarang || m;
    const detik = 15 + Math.hypot(tuju.x - p.x, tuju.y - p.y) / 5;
    if (m) {
      p.perisai = 0; // menyerang berarti melepas perisai sendiri
      lapor(m, `Awas! Pasukan ${p.kerajaan} sedang menuju keratonmu.`);
    }
    dunia.pasukanJalan.push({
      id: dunia.urut++, dari: p.id, ke: target, pasukan: kirim, jarah: [0, 0, 0],
      pulang: false, mulai: sekarang(), tiba: sekarang() + lama(detik),
    });
  },
  chat(p, { teks, kanal }) {
    teks = rapikan(teks, 200);
    if (!teks) throw new Tolak("Pesan kosong");
    batasi("chat:" + p.id, 5, 8);
    dunia.chat.push({
      id: dunia.urut++, t: sekarang(), dari: p.nama, kerajaan: p.kerajaan, asal: p.wilayah,
      kanal: kanal === "wilayah" ? p.wilayah : "jawa", teks,
    });
    if (dunia.chat.length > 200) dunia.chat.splice(0, dunia.chat.length - 200);
  },
};

function daftar({ nama, kerajaan, wilayah }) {
  nama = rapikan(nama, 16);
  kerajaan = rapikan(kerajaan, 24);
  if (nama.length < 2 || kerajaan.length < 2) throw new Tolak("Nama dan nama kerajaan minimal 2 huruf");
  if (!Object.hasOwn(WILAYAH, wilayah)) throw new Tolak("Pilih wilayah");
  const semua = Object.values(dunia.pemain);
  if (semua.length >= MAKS_PEMAIN) throw new Tolak("Dunia sudah penuh");
  if (semua.some((p) => p.kerajaan.toLowerCase() === kerajaan.toLowerCase())) throw new Tolak("Nama kerajaan sudah dipakai");
  // Cari tempat yang paling jauh dari tetangga.
  const [x0, x1] = WILAYAH[wilayah];
  let pilih;
  let jarak = -1;
  for (let i = 0; i < 60; i++) {
    const c = { x: Math.round(acak(x0, x1)), y: Math.round(acak(145, 260)) };
    const d = Math.min(1e9, ...[...semua, ...SARANG].map((p) => Math.hypot(p.x - c.x, p.y - c.y)));
    if (d > jarak) [pilih, jarak] = [c, d];
  }
  const token = randomBytes(24).toString("base64url");
  const id = "p" + dunia.urut++;
  dunia.pemain[id] = {
    id, kunci: hash(token), nama, kerajaan, wilayah, ...pilih,
    res: [400, 400, 120], dihitung: sekarang(), perisai: sekarang() + lama(600),
    bangunan: { keraton: 1, sawah: 1, hutan: 1, tambang: 1, gudang: 1, benteng: 0, barak: 1 },
    pasukan: { ...kosong(), tombak: 10, panah: 5 },
    proyek: null, latih: null, laporan: [],
  };
  kotor = true;
  simpan();
  return { token };
}

function siapa(req) {
  const token = /^Bearer ([\w-]{20,64})$/.exec(req.headers.authorization || "")?.[1];
  const kunci = token && hash(token);
  const p = kunci && Object.values(dunia.pemain).find((x) => x.kunci === kunci);
  if (!p) throw new Tolak("Sesi tidak dikenal, daftar lagi", 401);
  return p;
}

function keadaan(p, sejak) {
  detak();
  panen(p);
  const t = sekarang();
  return {
    waktu: t,
    permanen: bisaSimpan,
    aku: {
      id: p.id, nama: p.nama, kerajaan: p.kerajaan, wilayah: p.wilayah,
      res: p.res.map(Math.floor), laju: laju(p).map((v) => (v * CEPAT) / 5), kapasitas: kapasitas(p), aman: aman(p),
      bangunan: p.bangunan, pasukan: p.pasukan, batasPasukan: batasPasukan(p), totalPasukan: total(p),
      biaya: Object.fromEntries(Object.keys(BANGUNAN).map((k) => [k, biayaNaik(k, p.bangunan[k])])),
      proyek: p.proyek, latih: p.latih, laporan: p.laporan,
    },
    pemain: Object.values(dunia.pemain).map((m) => ({
      id: m.id, nama: m.nama, kerajaan: m.kerajaan, wilayah: m.wilayah, x: m.x, y: m.y,
      kuasa: kuasa(m), keraton: m.bangunan.keraton, perisai: m.perisai > t ? m.perisai : 0,
    })),
    sarang: SARANG.map((s) => ({ ...s, pulih: dunia.sarang[s.id] > t ? dunia.sarang[s.id] : 0 })),
    // Isi barisan orang lain tidak dikirim, hanya arah dan waktunya.
    jalan: dunia.pasukanJalan.map((j) => ({
      id: j.id, dari: j.dari, ke: j.ke, pulang: j.pulang, mulai: j.mulai, tiba: j.tiba,
      pasukan: j.dari === p.id ? j.pasukan : undefined,
    })),
    chat: dunia.chat.filter((c) => c.id > sejak && (c.kanal === "jawa" || c.kanal === p.wilayah)),
    aturan: { bangunan: BANGUNAN, pasukan: PASUKAN },
  };
}

function balas(res, status, isi) {
  const body = JSON.stringify(isi);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function baca(req) {
  return new Promise((resolve, reject) => {
    // Content-Type wajib JSON, supaya situs lain tidak bisa mengirim form ke sini.
    if (!String(req.headers["content-type"]).startsWith("application/json")) return reject(new Tolak("Harus JSON", 415));
    let isi = "";
    req.on("data", (c) => {
      isi += c;
      if (isi.length > 4096) {
        reject(new Tolak("Terlalu besar", 413));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        const v = JSON.parse(isi);
        if (!v || typeof v !== "object") throw 0;
        resolve(v);
      } catch {
        reject(new Tolak("JSON tidak valid"));
      }
    });
    req.on("error", reject);
  });
}

async function tangani(req, res, path) {
  try {
    // Di belakang Caddy, alamat asli ada di ujung X-Forwarded-For.
    const ip = String(req.headers["x-forwarded-for"] || "").split(",").pop().trim() || req.socket.remoteAddress;
    batasi("ip:" + ip, 600, 60);
    if (req.method === "GET" && path === "/api/online/dunia") {
      const sejak = Number(new URL(req.url, "http://x").searchParams.get("chat")) || 0;
      return balas(res, 200, keadaan(siapa(req), sejak));
    }
    if (req.method !== "POST") throw new Tolak("Tidak ditemukan", 404);
    const isi = await baca(req);
    if (path === "/api/online/daftar") {
      batasi("daftar:" + ip, 10, 3600);
      return balas(res, 200, daftar(isi));
    }
    const aksi = path.slice("/api/online/".length);
    if (!Object.hasOwn(perintah, aksi)) throw new Tolak("Tidak ditemukan", 404);
    const p = siapa(req);
    detak();
    panen(p);
    perintah[aksi](p, isi);
    kotor = true;
    balas(res, 200, { ok: true });
  } catch (e) {
    if (!(e instanceof Tolak)) console.error(e);
    if (!res.headersSent && !res.destroyed) balas(res, e.status || 500, { galat: e instanceof Tolak ? e.message : "Kesalahan server" });
  }
}

module.exports = { tangani, simpan };
