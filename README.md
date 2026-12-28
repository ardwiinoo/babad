# Babad Nusantara

Game strategi di browser. Satu file statis: `public/index.html`.

## Jalankan dengan Docker
    docker compose up -d --build
Buka http://localhost:8080 (di server: http://IP-SERVER:8080).

## Update
Ganti `public/index.html`, lalu jalankan lagi perintah di atas.

## Tanpa Docker
    python3 -m http.server 8080 -d public

## Catatan
- Save game tersimpan di browser pemain (localStorage), bukan di server.
  Ganti domain atau browser berarti save tidak ikut.
- Untuk domain publik, pasang HTTPS di depannya (Caddy, Nginx Proxy Manager, atau Cloudflare Tunnel).
