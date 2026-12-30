// Minimal shims so three's FBXLoader runs under Node (textures are handled separately).
import fs from 'node:fs';
globalThis.window ??= globalThis; globalThis.self ??= globalThis;
const el = () => ({ addEventListener() {}, removeEventListener() {}, style: {}, set src(_) {} });
globalThis.document ??= { createElementNS: el, createElement: el };
const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
export function loadFBX(p) { const b = fs.readFileSync(p); return new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), ''); }
