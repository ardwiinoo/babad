# Babad Nusantara

Game strategi di browser. Satu file statis, `public/index.html`, disajikan oleh `server.js` (Node, tanpa dependency).

## Jalankan di lokal

    node server.js

Buka http://localhost:3000. Atau dengan Docker, di http://localhost:8080:

    docker compose up -d --build

## Deploy

Push ke `main` membangun image, mengujinya, lalu men-deploy-nya. Lihat `.github/workflows/deploy.yml`.
Untuk update game, ganti `public/index.html` lalu push.

Server disiapkan sekali dengan skrip dari repo `infra`:

| Skrip | Nilai |
|---|---|
| `05-app-deploy.sh` | `APP=babad APP_PORT=3004 UPLOADS=0 MIGRATE=0 MEM=128m IMAGE=ghcr.io/ardwiinoo/babad` |
| `06-caddy.sh` | `DOMAIN=babad.ardwiinoo.my.id APP=babad APP_PORT=3004 MAX_BODY=1MB` |

Environment `production` di GitHub berisi secret `DEPLOY_SSH_KEY` serta variable `DEPLOY_HOST` dan `DEPLOY_KNOWN_HOSTS`.

Setelah server reboot, jalankan ulang workflow Deploy, karena file env di server hanya ada di memori.

## Catatan

Save game tersimpan di browser pemain (localStorage), bukan di server. Ganti domain atau browser berarti save tidak ikut.
