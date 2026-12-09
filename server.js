// Server web + WebSocket untuk Tangkap Ayam.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import QRCode from 'qrcode';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { GameServer } from './game.js';

// ---------- Login host ----------
// Email & password host diambil dari environment (diisi di Render), TIDAK ditulis di kode.
// Kalau HOST_PASSWORD kosong, halaman host terbuka tanpa login (mode pengembangan).
const HOST_EMAIL = (process.env.HOST_EMAIL || '').trim().toLowerCase();
const HOST_PASSWORD = process.env.HOST_PASSWORD || '';
const AUTH_ON = HOST_PASSWORD.length > 0;
const AUTH_SECRET = createHash('sha256').update(`tangkap-ayam|${HOST_EMAIL}|${HOST_PASSWORD}`).digest();
const TOKEN_TTL = 12 * 60 * 60 * 1000;
const sha = s => createHash('sha256').update(String(s)).digest();
const sameText = (a, b) => timingSafeEqual(sha(a), sha(b));
function signToken(exp) { return `${exp}.${createHmac('sha256', AUTH_SECRET).update(String(exp)).digest('hex')}`; }
function verifyHostToken(t) {
  if (!AUTH_ON) return true;
  if (typeof t !== 'string' || t.length > 200) return false;
  const [exp] = t.split('.');
  if (!/^\d+$/.test(exp || '') || Date.now() > Number(exp)) return false;
  return sameText(t, signToken(exp));
}
const loginFails = new Map(); // ip -> { n, until }
function clientIp(req) { return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '?'; }
function readJson(req, limit = 4096) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
// Render mengisi RENDER_EXTERNAL_URL otomatis, jadi QR langsung mengarah ke alamat publik
const PUBLIC_URL = process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || null;

const MOUNTS = [
  ['/vendor/three/', path.join(__dirname, 'node_modules', 'three', 'build')],
  ['/vendor/three-addons/', path.join(__dirname, 'node_modules', 'three', 'examples', 'jsm')],
  ['/vendor/xlsx/', path.join(__dirname, 'node_modules', 'xlsx', 'dist')],
  ['/', path.join(__dirname, 'public')]
];
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json',
  '.ico': 'image/x-icon', '.glb': 'model/gltf-binary', '.webmanifest': 'application/manifest+json'
};

function lanUrls() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) out.push(`http://${a.address}:${PORT}`);
  }
  return out;
}

function sendJson(res, code, obj) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function serveStatic(req, res, pathname) {
  if (pathname === '/') pathname = '/index.html';
  if (pathname === '/host') pathname = '/host.html';
  for (const [prefix, dir] of MOUNTS) {
    if (!pathname.startsWith(prefix)) continue;
    const file = path.normalize(path.join(dir, pathname.slice(prefix.length)));
    if (!file.startsWith(dir + path.sep)) break;
    try {
      const st = fs.statSync(file);
      if (!st.isFile()) continue;
      res.writeHead(200, {
        'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'cache-control': prefix === '/' && !pathname.startsWith('/models/') ? 'no-cache' : 'public, max-age=86400'
      });
      fs.createReadStream(file).pipe(res);
      return;
    } catch { /* coba mount berikutnya */ }
  }
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Halaman tidak ditemukan');
}

async function fetchGoogleSheet(link) {
  const m = /\/spreadsheets\/d\/([a-zA-Z0-9_-]{20,})/.exec(link || '');
  if (!m) throw new Error('Link Google Sheet tidak valid.');
  const gid = (/[#&?]gid=(\d+)/.exec(link) || [])[1] || '0';
  const url = `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=csv&gid=${gid}`;
  const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(10000) });
  const type = r.headers.get('content-type') || '';
  if (!r.ok || type.includes('text/html')) throw new Error('Sheet tidak bisa dibaca. Pastikan sudah di-share "Siapa saja yang memiliki link".');
  const text = await r.text();
  if (text.length > 2_000_000) throw new Error('Sheet terlalu besar.');
  return text;
}

const server = http.createServer(async (req, res) => {
  let url;
  try { url = new URL(req.url, 'http://x'); } catch { res.writeHead(400); return res.end(); }
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end(); }

  if (pathname === '/api/info') return sendJson(res, 200, { publicUrl: PUBLIC_URL, lanUrls: lanUrls() });
  if (pathname === '/api/host-auth') {
    return sendJson(res, 200, { required: AUTH_ON, valid: verifyHostToken(req.headers['x-host-token']) });
  }
  if (pathname === '/api/host-login' && req.method === 'POST') {
    if (!AUTH_ON) return sendJson(res, 200, { token: 'open' });
    const ip = clientIp(req), now = Date.now();
    const f = loginFails.get(ip);
    if (f && f.n >= 5 && now < f.until) return sendJson(res, 429, { error: 'Terlalu banyak percobaan. Tunggu 5 menit lalu coba lagi.' });
    let body;
    try { body = await readJson(req); } catch { return sendJson(res, 400, { error: 'Permintaan tidak valid.' }); }
    const okEmail = sameText(String(body.email || '').trim().toLowerCase(), HOST_EMAIL);
    const okPass = sameText(String(body.password || ''), HOST_PASSWORD);
    if (!(okEmail && okPass)) {
      const cur = f && now < f.until ? f : { n: 0, until: now + 5 * 60 * 1000 };
      cur.n++; loginFails.set(ip, cur);
      return sendJson(res, 401, { error: 'Email atau password salah.' });
    }
    loginFails.delete(ip);
    return sendJson(res, 200, { token: signToken(now + TOKEN_TTL) });
  }
  if (pathname === '/api/qr') {
    const text = (url.searchParams.get('text') || '').slice(0, 300);
    try {
      const svg = await QRCode.toString(text, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' });
      res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'no-store' });
      return res.end(svg);
    } catch { return sendJson(res, 400, { error: 'QR gagal' }); }
  }
  if (pathname === '/api/gsheet') {
    try { return sendJson(res, 200, { csv: await fetchGoogleSheet(url.searchParams.get('url')) }); }
    catch (e) { return sendJson(res, 400, { error: e.message || 'Gagal mengambil sheet.' }); }
  }
  if (pathname === '/healthz') { res.writeHead(200); return res.end('ok'); }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  serveStatic(req, res, pathname);
});

const game = new GameServer({ verifyHost: verifyHostToken });
if (!AUTH_ON) console.log('PERINGATAN: HOST_PASSWORD belum diisi, halaman host terbuka tanpa login.');
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 * 1024 });
wss.on('connection', ws => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  game.attach(ws);
});
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    try { ws.ping(); } catch { }
  }
}, 15000);

server.listen(PORT, () => {
  console.log(`Tangkap Ayam jalan di http://localhost:${PORT}`);
  console.log(`Layar host: http://localhost:${PORT}/host`);
  for (const u of lanUrls()) console.log(`Dari HP (WiFi yang sama): ${u}`);
});
