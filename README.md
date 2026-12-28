# Babad Nusantara

Game strategi di browser, disajikan oleh `server.js` (Node, tanpa dependency).

- **Lawan AI**: `public/index.html`, jalan sepenuhnya di browser.
- **Online**: `public/online.html` + `online.js`. Satu peta Jawa, saling serang, dan obrolan.

## Jalankan di lokal

    node server.js

Buka http://localhost:3000. Atau dengan Docker, di http://localhost:8080:

    docker compose up -d --build

## Deploy

Push ke `main` membangun image, mengujinya, lalu men-deploy-nya. Lihat `.github/workflows/deploy.yml`.

### Data mode online

Dunia online disimpan di `DATA_DIR/dunia.json` (default `/app/data`). **Di server produksi folder ini harus dipasangi volume.** Tanpa volume, semua kerajaan hilang setiap deploy. Kalau folder tidak bisa ditulis (container `--read-only`), server tetap jalan di memori dan pemain melihat peringatan.

Di produksi, `UPLOADS=1` pada skrip `05-app-deploy.sh` memasang `/srv/files/babad` ke `/app/uploads`, dan workflow mengisi `DATA_DIR=/app/uploads`. Cadangkan `dunia.json` di folder itu secara berkala.

Jalankan **satu** instance saja, karena data dipegang di memori.

`CEPAT=10 node server.js` membuat semua timer 10x lebih cepat untuk mencoba.

### Server

Server disiapkan sekali dengan skrip dari repo `infra`:

| Skrip | Nilai |
|---|---|
| `05-app-deploy.sh` | `APP=babad APP_PORT=3004 UPLOADS=1 MIGRATE=0 MEM=128m IMAGE=ghcr.io/ardwiinoo/babad` |
| `06-caddy.sh` | `DOMAIN=babad.ardwiinoo.my.id APP=babad APP_PORT=3004 MAX_BODY=1MB` |

Environment `production` di GitHub berisi secret `DEPLOY_SSH_KEY` serta variable `DEPLOY_HOST` dan `DEPLOY_KNOWN_HOSTS`.

Setelah server reboot, jalankan ulang workflow Deploy, karena file env di server hanya ada di memori.

## Catatan

Save game tersimpan di browser pemain (localStorage), bukan di server. Ganti domain atau browser berarti save tidak ikut.
