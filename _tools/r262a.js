// r262a.js — Item-Text im RAM ueber Teilstrings suchen (Kontext = vorheriges Zeichen)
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
const tests = [['ysterious', 0x4D], ['lower which', 0x66], ['lue Rose', 0x42], ['n Lavian', 0x69], ['looms', 0x62], ['Mysterious', 0x83]];
for (const [t, ctx] of tests) {
  const bits = bitsFor(t, ctx);
  if (!bits) { console.log('"' + t + '" ctx=0x' + ctx.toString(16) + ': nicht kodierbar'); continue; }
  let found = [];
  for (let s = 0; s < 8 && found.length < 5; s++) {
    const total = s + bits.length, nb = Math.ceil(total / 8);
    for (let a = lo; a + nb < hi; a++) {
      let ok = true;
      for (let i = 0; i < total; i++) {
        const bp = s + i;
        if (((R.ram8(a + (bp >> 3)) >> (7 - (bp & 7))) & 1) !== bits[i]) { ok = false; break; }
      }
      if (ok) { found.push('0x' + a.toString(16) + '/s' + s); }
    }
  }
  console.log('"' + t + '" ctx=0x' + ctx.toString(16) + ': ' + (found.join(', ') || 'nichts'));
}
