// r275a.js — Einzelwoerter mit festem Kontext (vorheriges Zeichen) im ISO suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');

const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const k = makeCodec(P4, Buffer.alloc(0));
const cache = new Map();
function codesFor(ctx) { if (!cache.has(ctx)) cache.set(ctx, k.treeCodes(ctx)); return cache.get(ctx); }
function bitsFor(text, ctx0) {
  const bits = []; let ctx = ctx0;
  for (const ch of text) {
    const m = codesFor(ctx); const c = m && m.get(ch.charCodeAt(0) & 0xFF);
    if (!c) return null;
    for (const b of c) bits.push(b);
    ctx = ch.charCodeAt(0) & 0xFF;
  }
  return bits;
}
function search(buf, bits) {
  const hits = [];
  for (let s = 0; s < 8; s++) {
    const total = s + bits.length, nb = Math.ceil(total / 8);
    for (let a = 0; a + nb <= buf.length; a++) {
      let ok = true;
      for (let i = 0; i < total; i++) if (((buf[a + ((s + i) >> 3)] >> (7 - ((s + i) & 7))) & 1) !== bits[i]) { ok = false; break; }
      if (ok) hits.push('0x' + a.toString(16) + '/s' + s);
    }
  }
  return hits;
}
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(EU.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(EU.readDir(20), '');
const tests = [['ysterious', 0x4D], ['flower', 0x20], ['Lavian', 0x20], ['looms', 0x62], ['Rose', 0x52], ['Rose', 0x20]];
for (const [t, ctx] of tests) {
  const bits = bitsFor(t, ctx);
  if (!bits) { console.log('"' + t + '" ctx=0x' + ctx.toString(16) + ': nicht kodierbar'); continue; }
  let found = [];
  for (const name of files) {
    if (/PROGRAM\.(513|516)$/.test(name)) continue;
    let d; try { d = EU.readFile(name); } catch (e) { continue; }
    const h = search(d, bits);
    if (h.length) found.push(name + ' ' + h.slice(0, 3).join(','));
  }
  console.log('"' + t + '" ctx=0x' + ctx.toString(16) + ': ' + (found.length ? found.join(' | ') : 'nichts'));
}
