// الحسابات والترتيب بملف JSON واحد. الرمز السري ما بينحفظ، بس بصمته
import {readFileSync, writeFileSync, renameSync, mkdirSync} from 'node:fs';
import {createHash, randomBytes, timingSafeEqual} from 'node:crypto';
import path from 'node:path';

export const season = (d = new Date()) => `${d.getUTCFullYear()}-Q${Math.floor(d.getUTCMonth() / 3) + 1}`;
const sha = t => createHash('sha256').update(t).digest('hex');

export class DB {
  constructor(dir) {
    this.file = path.join(dir, 'players.json');
    mkdirSync(dir, {recursive: true});
    this.p = Object.create(null);
    let raw = null;
    try { raw = readFileSync(this.file, 'utf8'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    if (raw !== null) Object.assign(this.p, JSON.parse(raw).p);   // ملف خربان بيوقّف التشغيل، أحسن ما نكتب فوقه
  }
  login(id, tok) {
    const p = typeof id === 'string' && this.p[id];
    if (!p || typeof tok !== 'string') return null;
    const a = Buffer.from(p.h, 'hex'), b = Buffer.from(sha(tok), 'hex');
    return timingSafeEqual(a, b) ? this.roll(p) : null;
  }
  create(name) {
    const id = randomBytes(9).toString('base64url'), tok = randomBytes(24).toString('base64url');
    const p = this.p[id] = {id, h: sha(tok), n: name, r: 1000, w: 0, d: 0, l: 0, s: season(), past: [], at: Date.now()};
    this.save();
    return {p, tok};
  }
  // موسم جديد: التصنيف بيقرّب نص المسافة للألف، والسجل بيبدأ من جديد
  roll(p) {
    const s = season();
    if (p.s !== s) {
      if (p.w + p.d + p.l) p.past = [{s: p.s, r: p.r, w: p.w, l: p.l}, ...(p.past || [])].slice(0, 8);
      Object.assign(p, {s, r: Math.round(1000 + (p.r - 1000) / 2), w: 0, d: 0, l: 0});
      this.save();
    }
    return p;
  }
  rate(win, lose, draw) {
    const e = 1 / (1 + 10 ** ((lose.r - win.r) / 400)), k = p => p.w + p.d + p.l < 10 ? 48 : 28;
    if (draw) { const a = Math.round(k(win) * (.5 - e)), b = Math.round(k(lose) * (e - .5)); win.r = Math.max(100, win.r + a); lose.r = Math.max(100, lose.r + b); win.d++; lose.d++; this.save(); return [a, b]; }
    const a = Math.max(1, Math.round(k(win) * (1 - e))), b = Math.max(1, Math.round(k(lose) * (1 - e)));
    win.r += a; lose.r = Math.max(100, lose.r - b); win.w++; lose.l++;
    this.save();
    return [a, -b];
  }
  top(me, n = 50) {
    const s = season();
    return Object.values(this.p).filter(p => p.s === s && p.w + p.d + p.l > 0).sort((a, b) => b.r - a.r).slice(0, n)
      .map(p => ({n: p.n, r: p.r, w: p.w, d: p.d, l: p.l, me: p.id === me ? 1 : 0}));
  }
  save() { this.dirty = true; if (!this.tm) { this.tm = setTimeout(() => this.flush(), 1500); this.tm.unref(); } }
  flush() {
    clearTimeout(this.tm); this.tm = null;
    if (!this.dirty) return;
    writeFileSync(this.file + '.tmp', JSON.stringify({p: this.p}), {mode: 0o600});
    renameSync(this.file + '.tmp', this.file);
    this.dirty = false;
  }
}
