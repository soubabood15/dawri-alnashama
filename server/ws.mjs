// WebSocket بسيط (RFC 6455): رسائل نصية قصيرة بس، وأي إطار غريب بيسكّر الاتصال
import {createHash} from 'node:crypto';

const MAX = 1024;
export function accept(req, socket) {
  const key = req.headers['sec-websocket-key'];
  if (!key || String(req.headers.upgrade).toLowerCase() !== 'websocket') { socket.destroy(); return null; }
  const hash = createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${hash}\r\n\r\n`);
  socket.setNoDelay(true);
  socket.setTimeout(30000, () => socket.destroy());
  const c = {onmsg: null, onclose: null, open: true, send, close};
  let buf = Buffer.alloc(0);

  function frame(op, data) {
    const n = data.length;
    const head = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : null;
    if (head) socket.write(Buffer.concat([head, data]));
  }
  function send(o) {
    if (!c.open) return;
    if (socket.writableLength > 256 * 1024) return close();   // اللي ما بيلحق يستقبل بنفصله وبيرجع لحاله
    frame(1, Buffer.from(JSON.stringify(o)));
  }
  function close() { if (c.open) { try { frame(8, Buffer.from([3, 232])); } catch {} socket.end(); setTimeout(() => socket.destroy(), 500).unref(); done(); } }
  function done() { if (c.open) { c.open = false; c.onclose && c.onclose(); } }

  socket.on('data', d => {
    buf = buf.length ? Buffer.concat([buf, d]) : d;
    while (c.open && buf.length >= 2) {
      const fin = buf[0] & 0x80, op = buf[0] & 15, masked = buf[1] & 0x80;
      let n = buf[1] & 127, at = 2;
      if (!fin || !masked || n === 127) return socket.destroy();
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); at = 4; }
      if (n > MAX) return socket.destroy();
      if (buf.length < at + 4 + n) return;
      const mask = buf.subarray(at, at + 4), data = Buffer.from(buf.subarray(at + 4, at + 4 + n));
      for (let i = 0; i < n; i++) data[i] ^= mask[i & 3];
      buf = buf.subarray(at + 4 + n);
      if (op === 8) return close();
      if (op === 9) frame(10, data);
      else if (op === 1 && c.onmsg) c.onmsg(data.toString('utf8'));
      else if (op !== 10 && op !== 1) return socket.destroy();
    }
  });
  socket.on('close', done);
  socket.on('error', () => socket.destroy());
  return c;
}
