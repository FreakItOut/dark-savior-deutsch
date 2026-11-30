// r246a.js — Item-Text als Huffman-Bitmuster im RAM suchen
const fs = require('fs');
const R = require('./ram_ss5.js');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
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
const lo = 0x200000, hi = 0x2D0000;
const texts = ['Blue Rose', 'Mysterious', 'flower which', 'only blooms', 'in Lavian', 'Chocolate', 'Rose'];
for (const t of texts) {
  for (const ctx of [0x83, 0x20, 0x00, 0x0d]) {
    const bits = bitsFor(t, ctx);
    if (!bits) { console.log(t + ' ctx=0x' + ctx.toString(16) + ': Zeichen nicht im Baum'); continue; }
    let found = [];
    for (let s = 0; s < 8 && found.length < 4; s++) {
      const total = s + bits.length, nb = Math.ceil(total / 8);
      for (let a = lo; a + nb < hi; a++) {
        let ok = true;
        for (let i = 0; i < total; i++) {
          const bp = s + i;
          const b = R.ram8(a + (bp >> 3));
          if (((b >> (7 - (bp & 7))) & 1) !== bits[i]) { ok = false; break; }
        }
        if (ok) { found.push('0x' + a.toString(16) + '/s' + s); break; }
      }
    }
    console.log('"' + t + '" ctx=0x' + ctx.toString(16) + ': ' + (found.join(', ') || 'nichts'));
  }
}
