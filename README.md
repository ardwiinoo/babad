# Babad Nusantara

Game strategi di browser, disajikan oleh `server.js` (Node, tanpa dependency).

- **Lawan AI**: `public/index.html`, jalan sepenuhnya di browser.
- **Main bareng**: room sampai 9 pemain (`public/room.js` + `relay.js`). Simulasi jalan di browser pembuat room, server hanya meneruskan pesan lewat WebSocket di `/ws`.

## Jalankan di lokal

    node server.js

Buka http://localhost:3000. Atau dengan Docker, di http://localhost:8080:

    docker compose up -d --build

## Deploy

Push ke `main` membangun image, mengujinya, lalu men-deploy-nya. Lihat `.github/workflows/deploy.yml`.

### Main bareng

Tidak butuh database atau volume: room hanya ada di memori, jadi ikut hilang saat server restart. Proxy di depan server harus meneruskan WebSocket dengan header `Host` asli (Caddy `reverse_proxy` sudah begitu).

Kalau host menutup tab, room berakhir.

## Catatan

Save game tersimpan di browser pemain (localStorage), bukan di server. Ganti domain atau browser berarti save tidak ikut.

## Versi baru: Perang Tanah Jawa (`public/baru/`)

Gaya perang kerajaan: dalam kastil dan luar kastil, squad 4 hero, pasukan T1-T5, riset, shield, teleport, kemah, pengintai, dan perebutan Bastion.

- `data.js` isi permainan (hero, pasukan, bangunan, riset, wilayah)
- `inti.js` aturan main dan simulasi perang, tanpa tampilan
- `gambar.js` gambar kanvas, `layar.js` panel dan sentuhan
- `aset.webp`, `aset.js` gambar yang dibuat dari versi klasik
