// r231b.js — "Blue Rose"/"Chocolate"/"Mysterious" als Huffman-Bitmuster
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');

const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const codec = makeCodec(P4, Buffer.alloc(0));
const cache = new Map();
function codesFor(ctx) {
  if (!cache.has(ctx)) cache.set(ctx, codec.treeCodes(ctx));
  return cache.get(ctx);
}
function bitsFor(text, startCtx) {
  const bits = [];
  let ctx = startCtx;
  for (const ch of text) {
    const sym = ch.charCodeAt(0) & 0xFF;
    const m = codesFor(ctx);
    const c = m && m.get(sym);
    if (!c) return null;
    for (const b of c) bits.push(b);
    ctx = sym;
  }
  return bits;
}
function searchFile(d, bits) {
  const n = bits.length, out = [];
  for (let s = 0; s < 8; s++) {
    const total = s + n, nbytes = Math.ceil(total / 8);
    if (nbytes > d.length) continue;
    const mask0 = (0xFF << (8 - s)) & 0xFF;
    let v0 = 0;
    for (let k = 0; k < 8 - s; k++) v0 = (v0 << 1) | bits[k];
    v0 = (v0 << (8 - s)) & 0xFF;
    for (let i = 0; i + nbytes <= d.length; i++) {
      if (s && (d[i] & mask0) !== v0) continue;
      let ok = true;
      for (let k = s; k < total; k++) {
        if (((d[i + (k >> 3)] >> (7 - (k & 7))) & 1) !== bits[k]) { ok = false; break; }
      }
      if (ok) out.push({ off: i, shift: s });
    }
  }
  return out;
}
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(EU.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(EU.readDir(20), '');
const texts = ['Blue Rose', 'Chocolate', 'Mysterious', 'blue rose'];
for (const t of texts) {
  for (const ctx of [0x83, 0x20, 0x00]) {
    const bits = bitsFor(t, ctx);
    if (!bits) { console.log('"' + t + '" ctx=0x' + ctx.toString(16) + ': Zeichen fehlt in Baeumen'); continue; }
    let hits = [];
    for (const name of files) {
      if (/PROGRAM\.(513|516)$/.test(name)) continue;
      let d; try { d = EU.readFile(name); } catch (e) { continue; }
      for (const x of searchFile(d, bits).slice(0, 3)) hits.push(name + ' @0x' + x.off.toString(16) + '/s' + x.shift);
    }
    console.log('"' + t + '" ctx=0x' + ctx.toString(16) + ': ' + (hits.length ? hits.join(', ') : 'nichts'));
  }
}
