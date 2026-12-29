// سيرفر محلي بدون أي مكتبات. بيطبع رابط اللابتوب ورابط التلفون.
import http from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {networkInterfaces} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT) || 8000;
const types = {'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json'};

const server = http.createServer(async (req, res) => {
  try {
    let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(root, rel);
    const type = types[path.extname(file)];
    const hidden = path.relative(root, file).split(path.sep).some(p => p.startsWith('.'));
    if (!type || hidden || !(await stat(file)).isFile()) throw new Error('not found');
    res.writeHead(200, {'Content-Type': type, 'Cache-Control': 'no-store'});
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end('404');
  }
});
server.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `المنفذ ${port} مشغول. جرّب: PORT=8001 npm run dev` : e.message);
  process.exit(1);
});
server.listen(port, '0.0.0.0', () => {
  console.log(`\n  Laptop:  http://localhost:${port}`);
  for (const n of Object.values(networkInterfaces()).flat())
    if (n.family === 'IPv4' && !n.internal) console.log(`  Phone:   http://${n.address}:${port}`);
  console.log('\n  Ctrl+C للإيقاف\n');
});
