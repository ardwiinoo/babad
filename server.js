// Static file server for the game, without dependencies.
// The production server starts every app with "node server.js" and checks /api/health.
// Files are read once at startup, so a request can never reach anything outside public/.
const { createHash } = require("node:crypto");
const { readdirSync, readFileSync } = require("node:fs");
const { createServer } = require("node:http");
const { extname, join, relative, sep } = require("node:path");
const relay = require("./relay.js");

const ROOT = join(__dirname, "public");
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
};

const files = new Map();
for (const entry of readdirSync(ROOT, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  const body = readFileSync(path);
  const url = "/" + relative(ROOT, path).split(sep).join("/");
  const file = {
    body,
    type: TYPES[extname(path).toLowerCase()] || "application/octet-stream",
    hash: createHash("sha256").update(body).digest("hex").slice(0, 32),
  };
  files.set(url, file);
  if (url.endsWith("/index.html")) files.set(url.slice(0, -"index.html".length), file);
}

function send(req, res, status, headers, body) {
  res.writeHead(status, { "Content-Length": Buffer.byteLength(body), ...headers });
  res.end(req.method === "HEAD" ? undefined : body);
}

const server = createServer((req, res) => {
  const text = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" };
  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(req, res, 405, { ...text, Allow: "GET, HEAD" }, "Method not allowed");
  }

  let path;
  try {
    path = decodeURIComponent(req.url.split("?")[0]);
  } catch {
    return send(req, res, 400, text, "Bad request");
  }
  if (path === "/api/health") return send(req, res, 200, text, "ok");

  // The game used to live under /baru/; old links and home screen icons still work.
  if (path === "/baru" || path.startsWith("/baru/")) return send(req, res, 302, { ...text, Location: "/" }, "Moved");

  const file = files.get(path);
  if (!file) return send(req, res, 404, text, "Not found");

  // "no-cache" means: keep a copy, but ask for a newer one each time. Updates show at once.
  const headers = { ETag: `"${file.hash}"`, "Cache-Control": "no-cache" };
  // Compared by hash because a proxy may add "W/" or a "-gzip" suffix to the tag.
  if ((req.headers["if-none-match"] || "").includes(file.hash)) {
    res.writeHead(304, headers);
    return res.end();
  }
  send(req, res, 200, { ...headers, "Content-Type": file.type }, file.body);
});

server.on("upgrade", relay.sambung);

server.listen(PORT, "0.0.0.0", () => console.log(`Babad Nusantara on port ${PORT}`));

// Node is PID 1 in the container, so it must handle the stop signal itself.
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    server.closeIdleConnections();
    // Sambungan WebSocket tidak ditunggu.
    setTimeout(() => process.exit(0), 300).unref();
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
