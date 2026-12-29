// بيجمع المشروع كله بملف HTML واحد: dist/dawri-alnashama-3d.html
import {readFile, writeFile, mkdir, readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFile(path.join(root, p), 'utf8');

let css = await read('css/style.css');
for (const [ref, font] of [...css.matchAll(/url\(\.\.\/(fonts\/[^)]+)\)/g)]) {
  const data = (await readFile(path.join(root, font))).toString('base64');
  css = css.replaceAll(ref, () => `url(data:font/woff2;base64,${data})`);
}
let html = await read('index.html');
html = html.replace('<link rel="stylesheet" href="css/style.css">', () => `<style>\n${css}</style>`);
html = html.replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>\n/g, '');
// أصوات الجمهور جوّا الملف، عشان تشتغل بدون سيرفر
const snd = {};
for (const f of await readdir(path.join(root, 'snd')))
  if (f.endsWith('.m4a')) snd[f.slice(0, -4)] = 'data:audio/mp4;base64,' + (await readFile(path.join(root, 'snd', f))).toString('base64');
html = html.replace('<script src="js/crowd.js">', m => `<script>const SNDD=${JSON.stringify(snd)}</script>\n${m}`);
for (const [tag, src] of [...html.matchAll(/<script src="([^"]+)"><\/script>/g)]) {
  const js = (await read(src.split('?')[0])).replaceAll('</script', '<\\/script');
  html = html.replace(tag, () => `<script>\n${js}</script>`);
}
await mkdir(path.join(root, 'dist'), {recursive: true});
await writeFile(path.join(root, 'dist/dawri-alnashama-3d.html'), html);
console.log(`dist/dawri-alnashama-3d.html  ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
