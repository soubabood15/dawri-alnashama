// سيرفر محلي بدون أي مكتبات. بيطبع رابط اللابتوب ورابط التلفون.
import http from 'node:http';
import {serveFile, printLinks} from './static.mjs';

const port = Number(process.env.PORT) || 8000;
const server = http.createServer(serveFile);
server.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `المنفذ ${port} مشغول. جرّب: PORT=8001 npm run dev` : e.message);
  process.exit(1);
});
server.listen(port, '0.0.0.0', () => printLinks(port));
