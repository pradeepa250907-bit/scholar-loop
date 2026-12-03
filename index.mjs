import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = Number(process.env.PORT || 3001);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,PUT,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 15 * 1024 * 1024) {
      throw new Error('Payload too large');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,PUT,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (urlPath === '/api/health') {
    sendJson(res, 200, { ok: true, service: 'scholar-loop-api' });
    return;
  }

  if (urlPath === '/api/db' && req.method === 'GET') {
    try {
      const raw = await fs.readFile(DB_FILE, 'utf8');
      sendJson(res, 200, JSON.parse(raw));
    } catch {
      sendJson(res, 404, { error: 'No persisted DB yet' });
    }
    return;
  }

  if (urlPath === '/api/db' && req.method === 'PUT') {
    try {
      await ensureDataDir();
      const raw = await readBody(req);
      const parsed = JSON.parse(raw);
      await fs.writeFile(DB_FILE, JSON.stringify(parsed, null, 2), 'utf8');
      sendJson(res, 200, { saved: true });
    } catch (err) {
      sendJson(res, 400, { error: err instanceof Error ? err.message : 'Invalid JSON' });
    }
    return;
  }

  // Serve built frontend if dist/ exists
  try {
    const safePath = urlPath === '/' ? '/index.html' : urlPath;
    const candidate = path.normalize(path.join(DIST_DIR, safePath));
    if (!candidate.startsWith(DIST_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    const stat = await fs.stat(candidate).catch(() => null);
    const targetFile = stat && stat.isFile() ? candidate : path.join(DIST_DIR, 'index.html');
    const content = await fs.readFile(targetFile);
    const ext = path.extname(targetFile);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  } catch {
    sendJson(res, 404, { error: 'Not found. Run Vite dev server or npm run build first.' });
  }
});

server.listen(PORT, () => {
  console.log(`ScholarLoop persistence server listening on http://localhost:${PORT}`);
});
