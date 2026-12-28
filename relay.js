// Room untuk main bareng. Server hanya meneruskan pesan: simulasi jalan di browser pembuat room (host).
// WebSocket ditulis sendiri (RFC 6455) supaya tetap tanpa dependency.
const { createHash, randomBytes, randomInt } = require("node:crypto");

const MAKS_ROOM = 40;
const KURSI = 6;
const MAKS_TAMU = 8 * 1024; // byte per pesan dari tamu
const MAKS_HOST = 4 * 1024 * 1024; // keadaan dunia penuh
const ANTREAN = 8 * 1024 * 1024; // penerima yang terlalu lambat diputus, lalu sambung ulang
const TENGGANG = 45000; // lama room menunggu host kembali

const rooms = new Map();

function bingkai(opcode, data) {
  const n = data.length;
  let h;
  if (n < 126) h = Buffer.from([0x80 | opcode, n]);
  else if (n < 65536) {
    h = Buffer.alloc(4);
    h[0] = 0x80 | opcode;
    h[1] = 126;
    h.writeUInt16BE(n, 2);
  } else {
    h = Buffer.alloc(10);
    h[0] = 0x80 | opcode;
    h[1] = 127;
    h.writeBigUInt64BE(BigInt(n), 2);
  }
  return Buffer.concat([h, data]);
}

function kirim(c, isi) {
  if (!c || c.mati) return;
  if (c.sock.writableLength > ANTREAN) return tutup(c);
  c.sock.write(bingkai(1, Buffer.from(typeof isi === "string" ? isi : JSON.stringify(isi))));
}

function tutup(c) {
  if (c.mati) return;
  c.mati = true;
  c.sock.destroy();
  lepas(c);
}

function lepas(c) {
  const { room, anggota } = c;
  if (!room || anggota.c !== c) return;
  anggota.c = null;
  if (!room.mulai && anggota.id !== room.host) room.anggota.delete(anggota.id);
  if (anggota.id === room.host) {
    clearTimeout(room.timer);
    room.timer = setTimeout(() => bubarkan(room, "Host keluar, room ditutup."), room.mulai ? TENGGANG : 5000);
    room.timer.unref();
  }
  lobi(room);
}

function bubarkan(room, pesan) {
  rooms.delete(room.kode);
  for (const a of room.anggota.values()) kirim(a.c, { t: "bubar", pesan });
}

function lobi(room) {
  const anggota = [...room.anggota.values()].map((a) => ({
    id: a.id, nama: a.nama, kerajaan: a.kerajaan, ri: a.ri, host: a.id === room.host, online: !!a.c,
  }));
  for (const a of room.anggota.values()) kirim(a.c, { t: "lobi", kode: room.kode, mulai: room.mulai, anggota });
}

const rapikan = (s, maks) =>
  String(s ?? "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e<>&"]/g, "").replace(/\s+/g, " ").trim().slice(0, maks);
const wilayahKosong = (room, ri, id) =>
  Number.isInteger(ri) && ri >= 0 && ri < KURSI && ![...room.anggota.values()].some((a) => a.ri === ri && a.id !== id);
const galat = (c, pesan) => kirim(c, { t: "galat", pesan });

function masuk(c, room, m) {
  const nama = rapikan(m.nama, 16) || "Tanpa nama";
  const kerajaan = rapikan(m.kerajaan, 24) || "Kerajaan " + nama;
  let ri = m.ri;
  if (!wilayahKosong(room, ri)) ri = [...Array(KURSI).keys()].find((i) => wilayahKosong(room, i));
  const anggota = { id: ++room.urut, token: randomBytes(18).toString("base64url"), nama, kerajaan, ri, c };
  room.anggota.set(anggota.id, anggota);
  c.room = room;
  c.anggota = anggota;
  kirim(c, { t: "masuk", kode: room.kode, aku: anggota.id, token: anggota.token });
  lobi(room);
}

function pesan(c, teks) {
  let m;
  try {
    m = JSON.parse(teks);
    if (!m || typeof m !== "object") throw 0;
  } catch {
    return tutup(c);
  }
  const { room, anggota } = c;
  if (!room) {
    if (m.t === "buat") {
      if (rooms.size >= MAKS_ROOM) return galat(c, "Server sedang penuh");
      let kode;
      do kode = Array.from({ length: 5 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[randomInt(31)]).join("");
      while (rooms.has(kode));
      const baru = { kode, anggota: new Map(), urut: 0, host: 1, mulai: false, timer: null };
      rooms.set(kode, baru);
      return masuk(c, baru, m);
    }
    const tuju = rooms.get(String(m.kode || "").toUpperCase());
    if (m.t === "gabung") {
      if (!tuju) return galat(c, "Kode room tidak ditemukan");
      if (tuju.mulai) return galat(c, "Permainan di room itu sudah dimulai");
      if (tuju.anggota.size >= KURSI) return galat(c, "Room penuh (6 kerajaan)");
      return masuk(c, tuju, m);
    }
    if (m.t === "ulang") {
      const a = tuju && [...tuju.anggota.values()].find((x) => x.token === m.token);
      if (!a) return kirim(c, { t: "bubar", pesan: "Room sudah ditutup." });
      if (a.c) { const lama = a.c; a.c = null; tutup(lama); }
      a.c = c;
      c.room = tuju;
      c.anggota = a;
      if (a.id === tuju.host) clearTimeout(tuju.timer);
      kirim(c, { t: "masuk", kode: tuju.kode, aku: a.id, token: a.token });
      lobi(tuju);
      // Host diminta mengirim dunia penuh ke pemain yang baru kembali.
      if (tuju.mulai && a.id !== tuju.host) kirim(tuju.anggota.get(tuju.host)?.c, { t: "kembali", dari: a.id });
      return;
    }
    return;
  }
  const host = anggota.id === room.host;
  if (m.t === "chat") {
    const isi = rapikan(m.teks, 160);
    const t = Date.now();
    if (!isi || t - (c.chat || 0) < 700) return;
    c.chat = t;
    for (const a of room.anggota.values()) kirim(a.c, { t: "chat", nama: anggota.nama, ri: anggota.ri, teks: isi });
  } else if (m.t === "pilih" && !room.mulai) {
    if (wilayahKosong(room, m.ri, anggota.id)) anggota.ri = m.ri;
    lobi(room);
  } else if (m.t === "mulai" && host && !room.mulai) {
    room.mulai = true;
    lobi(room);
  } else if (m.t === "cmd" && !host && room.mulai) {
    kirim(room.anggota.get(room.host)?.c, { t: "cmd", dari: anggota.id, c: m.c });
  } else if (m.t === "dunia" && host) {
    // Diteruskan apa adanya, tanpa dibongkar ulang.
    for (const a of room.anggota.values()) if (a.id !== room.host) kirim(a.c, teks);
  } else if (m.t === "untuk" && host) {
    const a = room.anggota.get(m.id);
    if (a && a.id !== room.host) kirim(a.c, m.m);
  } else if (m.t === "keluar") {
    if (host) return bubarkan(room, "Host menutup room.");
    room.anggota.delete(anggota.id);
    c.room = null;
    lobi(room);
  }
}

function baca(c, potong) {
  c.buf = c.buf.length ? Buffer.concat([c.buf, potong]) : potong;
  while (!c.mati) {
    const b = c.buf;
    if (b.length < 2) return;
    const fin = b[0] & 0x80, op = b[0] & 0x0f, bertopeng = b[1] & 0x80;
    let n = b[1] & 0x7f, i = 2;
    if (b[0] & 0x70 || !bertopeng) return tutup(c);
    if (n === 126) {
      if (b.length < 4) return;
      n = b.readUInt16BE(2);
      i = 4;
    } else if (n === 127) {
      if (b.length < 10) return;
      n = Number(b.readBigUInt64BE(2));
      i = 10;
    }
    const maks = c.anggota && c.anggota.id === c.room?.host ? MAKS_HOST : MAKS_TAMU;
    if (n > maks || (op >= 8 && (n > 125 || !fin))) return tutup(c);
    if (b.length < i + 4 + n) return;
    const topeng = b.subarray(i, i + 4);
    const data = Buffer.from(b.subarray(i + 4, i + 4 + n));
    for (let k = 0; k < n; k++) data[k] ^= topeng[k & 3];
    c.buf = b.subarray(i + 4 + n);
    if (op === 8) return tutup(c);
    if (op === 9) c.sock.write(bingkai(10, data));
    else if (op === 10) c.hidup = true;
    else if (op === 1 || op === 0) {
      if ((op === 1) === !!c.potongan.length) return tutup(c);
      c.potongan.push(data);
      c.panjang += data.length;
      if (c.panjang > maks) return tutup(c);
      if (fin) {
        const teks = Buffer.concat(c.potongan).toString("utf8");
        c.potongan = [];
        c.panjang = 0;
        // Pembatas pesan untuk tamu.
        const t = Date.now();
        if (t - c.jendela > 1000) { c.jendela = t; c.jumlah = 0; }
        if (++c.jumlah > (maks === MAKS_HOST ? 200 : 80)) return tutup(c);
        pesan(c, teks);
      }
    } else return tutup(c);
  }
}

const semua = new Set();
setInterval(() => {
  for (const c of semua) {
    if (c.mati) semua.delete(c);
    else if (!c.hidup) tutup(c);
    else {
      c.hidup = false;
      c.sock.write(bingkai(9, Buffer.alloc(0)));
    }
  }
}, 20000).unref();

function sambung(req, sock) {
  const tolak = () => sock.end("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n");
  const kunci = req.headers["sec-websocket-key"];
  // Hanya halaman dari alamat yang sama yang boleh menyambung.
  let asal = null;
  try { asal = new URL(req.headers.origin).host; } catch {}
  if (req.url !== "/ws" || String(req.headers.upgrade).toLowerCase() !== "websocket" || !kunci || asal !== req.headers.host) return tolak();
  const terima = createHash("sha1").update(kunci + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
  sock.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + terima + "\r\n\r\n");
  sock.setNoDelay(true);
  const c = { sock, buf: Buffer.alloc(0), potongan: [], panjang: 0, room: null, anggota: null, mati: false, hidup: true, jendela: 0, jumlah: 0 };
  semua.add(c);
  sock.on("data", (d) => {
    try { baca(c, d); } catch (e) { console.error(e); tutup(c); }
  });
  sock.on("error", () => tutup(c));
  sock.on("close", () => tutup(c));
}

module.exports = { sambung };
