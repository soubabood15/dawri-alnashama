// سيرفر المبارزة: بيشغّل نفس محاكاة اللعبة (js/match.js و js/duel.js) وهو الحكم الوحيد.
// اللاعب بيبعث اتجاه وأزرار بس. المكان والسرعة والأهداف بيحسبهم السيرفر.
import http from 'node:http';
import vm from 'node:vm';
import path from 'node:path';
import {readFileSync} from 'node:fs';
import {randomInt} from 'node:crypto';
import {serveFile, printLinks, root} from '../tools/static.mjs';
import {accept} from './ws.mjs';
import {DB, season} from './db.mjs';

const PORT = Number(process.env.PORT) || 8080, TICK = 1000 / 60;
const db = new DB(process.env.DATA || path.join(root, 'server/data'));
const MAXC = 500, WAIT = 20000, BITS = 255, LEN = Number(process.env.LEN) || 4, QMAX = 8;
const ORIGINS = (process.env.ORIGINS || '').split(',').filter(Boolean);

/* ---------- المحرّك ---------- */
const el = {style: {}, className: '', innerHTML: '', classList: {add() {}, remove() {}, toggle() {}}};
const ctx = vm.createContext({document: {querySelector: () => el}, localStorage: {getItem: () => null, setItem() {}}, setTimeout: () => 0, clearTimeout() {}});
// صفارة الحكم وصوت الجمهور وكلام الشاشة بينبعثوا للاعبين كأحداث
vm.runInContext(`const EV=(...a)=>{if(G&&G.ev)G.ev.push(a)},SENT=new Set(['whistle','post','roar']),S=new Proxy({},{get:(_,k)=>k==='mute'?false:(...a)=>{if(SENT.has(k))EV(k,...a)}});
const REC=[],record=()=>{},hud=()=>{},showHalf=()=>EV('toast','نهاية الشوط الأول',2600),endMatch=()=>{};`, ctx);
for (const f of ['utils', 'teams', 'match', 'versus', 'cel-root', 'cele']) vm.runInContext(readFileSync(path.join(root, `js/${f}.js`), 'utf8'), ctx, {filename: f + '.js'});
const E = vm.runInContext(`(()=>{toast=(h,ms,g)=>EV('toast',h,ms,!!g);
 const use=g=>{G=g;KG=g.o.wet?.33:.42;inp=g.U[g.ut].inp};
 return{make(o){newMatch(o);G.srv=true;G.ev=[];return G},
 step(g,ins){use(g);for(const t of[0,1]){const q=ins[t];if(q)applyBits(g.U[t].inp,q.x,q.y,q.b)}step(DT)},
 shadow(g){use(g);return newShadow()},pack(g,sh){use(g);return packState(sh)},cleanName,celSlots,clubs:TEAMS.map(t=>t.id)}})()`, ctx);

/* ---------- الغرف ---------- */
const users = new Map(), rooms = new Set(), codes = new Map(), queue = {ranked: [], casual: []}, pairs = new Map(), born = new Map();
let conns = 0;
const club = c => E.clubs.includes(c) ? c : E.clubs[0];
/* احتفالات اللاعب: أسماء من القائمة بس */
const cel = (u, m) => { if (m.cel) u.cel = E.celSlots(m.cel); };
const pub = p => ({n: p.n, r: p.r, w: p.w, d: p.d, l: p.l});

function startRoom(a, b, mode) {
  for (const u of [a, b]) unqueue(u);
  const o = {me: a.club, opp: b.club, lv: 1, len: LEN, vs: true, wet: randomInt(4) === 0, cs: [a.cel, b.cel]};
  const r = {u: [a, b], mode, o, g: E.make(o), q: [[], []], ack: [0, 0], idle: [0, 0], sh: null, full: [1, 1], ev: [[], []], n: 0, w: 0, gone: [0, 0], left: [WAIT, WAIT], elo: [a.p.r, b.p.r], names: [a.p.n, b.p.n]};
  rooms.add(r);
  for (const i of [0, 1]) { r.u[i].room = r; r.u[i].side = i; hello(r, i); }
}
function hello(r, i, re) {
  r.full[i] = 1; r.q[i] = []; r.ev[i] = [];
  r.u[i].send({t: 'go', re, side: i, seq: r.ack[i], mode: r.mode, names: r.names, clubs: [r.o.me, r.o.opp], len: LEN, wet: r.o.wet, elo: r.elo});
}
function endRoom(r, w, why) {
  if (!rooms.delete(r)) return;
  let d = [0, 0], un = false;
  if (r.mode === 'ranked' && w >= 0) {
    // نفس الاثنين أكثر من 4 مرات باليوم: المباراة ما بتغيّر التصنيف، عشان ما حدا يرفع حساب ثاني
    const k = new Date().toISOString().slice(0, 10) + [r.u[0].p.id, r.u[1].p.id].sort().join('|'), n = (pairs.get(k) || 0) + 1;
    pairs.set(k, n); un = n > 4;
    if (!un) { const x = w === 2 ? db.rate(r.u[0].p, r.u[1].p, true) : db.rate(r.u[w].p, r.u[1 - w].p); d = w === 1 ? [x[1], x[0]] : x; }
  }
  r.u.forEach((u, i) => { u.room = null; u.send({t: 'end', w, why, sc: r.g.score, mode: r.mode, d: d[i], un, p: pub(u.p), goals: r.g.goals, stats: r.g.stats}); if (!u.c) users.delete(u.p.id); });
}
function stepRoom(r, dtms) {
  if (r.gone[0] || r.gone[1]) {               // انقطع واحد: المباراة بتوقف، وإله 20 ثانية بالمجموع
    for (const i of [0, 1]) if (r.gone[i]) {
      r.left[i] -= dtms;
      if (r.left[i] <= 0) return endRoom(r, r.gone[1 - i] ? -1 : 1 - i, 'left');
      if (r.w++ % 60 === 0) r.u[1 - i].send({t: 'wait', s: Math.ceil(r.left[i] / 1000)});
    }
    r.q = [[], []];
    return;
  }
  const ins = [0, 1].map(i => {
    const q = r.q[i];
    while (q.length > QMAX) { const x = q.shift(); q[0].b |= x.b & 63; }     // تأخّر كثير: بنرمي الزايد وبنحافظ على الكبسات
    const x = q.shift();
    if (x) { r.ack[i] = x.s; r.idle[i] = 0; return x; }
    return ++r.idle[i] > 30 ? {x: 0, y: 0, b: 0} : null;       // null = كمّل على آخر أمر
  });
  E.step(r.g, ins);
  if (r.g.ev.length) { for (const i of [0, 1]) r.ev[i].push(...r.g.ev); r.g.ev.length = 0; }
  const over = r.g.state === 'end';
  if (over || ++r.n % 3 === 0) {
    const d = E.pack(r.g, r.sh ||= E.shadow(r.g));             // نفس الفروقات للاثنين، واللي لسا داخل بياخذ الحالة كاملة
    for (const i of [0, 1]) { r.u[i].send({t: 's', a: r.ack[i], e: r.ev[i], ...(r.full[i] ? E.pack(r.g, E.shadow(r.g)) : d)}); r.full[i] = 0; r.ev[i] = []; }
  }
  if (over) endRoom(r, r.g.score[0] === r.g.score[1] ? 2 : r.g.score[0] > r.g.score[1] ? 0 : 1, 'done');
}

/* ---------- البحث عن خصم ---------- */
function unqueue(u) { for (const k in queue) { const i = queue[k].findIndex(x => x.u === u); if (i >= 0) queue[k].splice(i, 1); } if (u.code) { codes.delete(u.code); u.code = null; } }
function match() {
  const now = Date.now();
  while (queue.casual.length > 1) startRoom(queue.casual[0].u, queue.casual[1].u, 'casual');
  const q = queue.ranked;                     // الفرق المسموح بالتصنيف بيكبر مع الانتظار
  for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) {
    const lim = 100 + 25 * Math.min(now - q[i].at, now - q[j].at) / 1000;
    if (Math.abs(q[i].u.p.r - q[j].u.p.r) <= lim) { startRoom(q[i].u, q[j].u, 'ranked'); return match(); }
  }
}

/* ---------- الرسائل ---------- */
const ON = {
  q(u, m) { if (u.room || !Object.hasOwn(queue, m.m)) return; unqueue(u); cel(u, m); if (m.club) u.club = club(m.club); queue[m.m].push({u, at: Date.now()}); match(); },
  x(u) { unqueue(u); },
  room(u, m) { if (u.room) return; unqueue(u); cel(u, m); u.club = club(m.club); const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c; do c = Array.from({length: 5}, () => A[randomInt(A.length)]).join(''); while (codes.has(c)); u.code = c; codes.set(c, u); u.send({t: 'code', c}); },
  join(u, m) { if (u.room) return; const h = codes.get(String(m.c)); if (++u.tries > 20 || !h || h === u) return u.send({t: 'err', c: 'code'}); cel(u, m); u.club = club(m.club); startRoom(h, u, 'casual'); },
  i(u, m) {
    const r = u.room;
    if (!r || !Number.isInteger(m.s) || m.s <= u.seq || m.s > u.seq + 600 || !Number.isInteger(m.b)) return;
    let x = Number(m.x), y = Number(m.y); if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; }
    u.seq = m.s; r.q[u.side].push({s: m.s, x, y, b: m.b & BITS});
  },
  o(u, m) { if (m.n === u.pn) { u.rtt = u.rtt * .7 + (Date.now() - u.pt) * .3; u.pn = 0; } },
  lb(u) { u.send({t: 'lb', season: season(), top: db.top(u.p.id)}); },
  quit(u) { if (u.room) endRoom(u.room, 1 - u.side, 'left'); },
};
function connect(c, ip) {
  conns++;
  let u = null, tok = 150, at = Date.now();
  c.onmsg = s => {
    const now = Date.now(); tok = Math.min(150, tok + (now - at) * .09); at = now;      // 90 رسالة بالثانية كحد
    if (--tok < 0) return c.close();
    let m; try { m = JSON.parse(s); } catch { return c.close(); }
    if (!m || typeof m !== 'object') return c.close();
    if (!u) {
      if (m.t !== 'hi') return c.close();
      const name = E.cleanName(m.name) || 'لاعب';
      let p = db.login(m.id, m.tok), t;
      if (!p) {
        const b = born.get(ip) || {n: 0, at: now}; if (now - b.at > 36e5) Object.assign(b, {n: 0, at: now});
        if (++b.n > 30) { c.send({t: 'err', c: 'busy'}); return c.close(); }
        born.set(ip, b); ({p, tok: t} = db.create(name));
      }
      u = users.get(p.id);
      if (u) { if (u.c && u.c !== c) { const o = u.c; u.c = null; o.send({t: 'err', c: 'old'}); o.close(); } }
      else { u = {p, cel: E.celSlots(), rtt: 60, seq: 0, tries: 0, room: null, send(x) { this.c && this.c.send(x); }}; users.set(p.id, u); }
      u.c = c; if (p.n !== name) { p.n = name; db.save(); }
      if (!u.room) u.club = club(m.club);
      u.send({t: 'me', id: p.id, tok: t, p: pub(p)});
      if (u.room) { const r = u.room; u.seq = r.ack[u.side]; r.gone[u.side] = 0; hello(r, u.side, 1); r.u[1 - u.side].send({t: 'back'}); }
      return;
    }
    if (u.c === c && Object.hasOwn(ON, m.t)) ON[m.t](u, m);
  };
  c.onclose = () => { conns--; if (!u || u.c !== c) return; u.c = null; unqueue(u); if (u.room) { u.room.gone[u.side] = 1; u.room.w = 0; } else users.delete(u.p.id); };
}

/* ---------- التشغيل ---------- */
const server = http.createServer((req, res) => req.url === '/health' ? res.writeHead(200, {'Content-Type': 'application/json'}).end(JSON.stringify({rooms: rooms.size, players: users.size})) : serveFile(req, res));
server.on('upgrade', (req, socket) => {
  socket.on('error', () => socket.destroy());
  const o = req.headers.origin; let ok = false; try { ok = !o || new URL(o).host === req.headers.host || ORIGINS.includes(o); } catch {}
  if (!ok || conns >= MAXC || new URL(req.url, 'http://x').pathname !== '/ws') return socket.end('HTTP/1.1 403 Forbidden\r\n\r\n');
  const c = accept(req, socket); if (c) connect(c, req.socket.remoteAddress);
});
let last = performance.now(), acc = 0;
setInterval(() => {
  const now = performance.now(); acc = Math.min(acc + now - last, 150); last = now;
  while (acc >= TICK) { acc -= TICK; for (const r of [...rooms]) try { stepRoom(r, TICK); } catch (e) { console.error(e); endRoom(r, -1, 'error'); } }
}, 4);
setInterval(match, 1000);
setInterval(() => { for (const u of users.values()) { u.pn = randomInt(1, 1e9); u.pt = Date.now(); u.send({t: 'p', n: u.pn, r: Math.round(u.rtt)}); } }, 2000);
setInterval(() => { const d = new Date().toISOString().slice(0, 10); for (const k of pairs.keys()) if (!k.startsWith(d)) pairs.delete(k); }, 36e5);
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { db.flush(); process.exit(0); });
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `المنفذ ${PORT} مشغول. جرّب: PORT=8081 npm run online` : e.message); process.exit(1); });
server.listen(PORT, '0.0.0.0', () => printLinks(PORT));
