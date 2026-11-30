// r296a.js — LZSS-Bruteforce ueber Startoffsets; Score: u16<0x800 hoch, Nullen ~50%, Low-Bytes vielfaeltig
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.496');
function lzss(src, { offBits, lenBits, msb, lenBias, flagPolarity }, cap) {
  const dst = [];
  const ring = new Uint8Array(1 << offBits);
  let r = (1 << offBits) - offBits - 1, p = 0, bit = 0;
  const getBits = n => { let v = 0; for (let i = 0; i < n; i++) { if (p >= src.length) return -1; const b = (src[p] >> (msb ? 7 - bit : bit)) & 1; v = msb ? ((v << 1) | b) : (v | (b << i)); if (++bit === 8) { bit = 0; p++; } } return v; };
  while (dst.length < cap && p < src.length) {
    const flag = getBits(8);
    if (flag < 0) break;
    for (let i = 0; i < 8 && dst.length < cap; i++) {
      const b = (flag >> (msb ? 7 - i : i)) & 1;
      const lit = flagPolarity ? b === 0 : b === 1;
      if (lit) { const v = getBits(8); if (v < 0) return dst; dst.push(v); ring[r] = v; r = (r + 1) & ((1 << offBits) - 1); }
      else {
        const off = getBits(offBits), len = getBits(lenBits);
        if (off < 0 || len < 0) return dst;
        let pos = (r - off - 1) & ((1 << offBits) - 1);
        for (let k = 0; k < len + lenBias; k++) { const v = ring[pos]; pos = (pos + 1) & ((1 << offBits) - 1); dst.push(v); ring[r] = v; r = (r + 1) & ((1 << offBits) - 1); }
      }
    }
  }
  return dst;
}
function score(out) {
  if (out.length < 2048) return null;
  let small = 0, tot = 0; const odd = new Set(); let zeros = 0;
  for (let i = 0; i + 1 < out.length; i += 2) { const v = (out[i] << 8) | out[i + 1]; if (v < 0x800) small++; tot++; odd.add(out[i + 1]); }
  for (const b of out) if (b === 0) zeros++;
  const z = zeros / out.length;
  return { frac: small / tot, odd: odd.size, zero: z, len: out.length };
}
const variants = [];
for (const msb of [true, false]) for (const offBits of [11, 12, 13]) for (const lenBits of [3, 4, 5]) for (const lenBias of [1, 2, 3]) for (const flagPolarity of [0, 1]) variants.push({ msb, offBits, lenBits, lenBias, flagPolarity });
const best = [];
for (let start = 0x29000; start <= 0x2a200; start += 2) {
  for (const v of variants) {
    const out = lzss(d.slice(start), v, 8192);
    const s = score(out);
    if (!s) continue;
    if (s.zero > 0.62 || s.zero < 0.3) continue; // echtes Textformat ~50%
    best.push({ start, v, s });
  }
}
best.sort((a, b) => (b.s.frac - a.s.frac) || (b.s.odd - a.s.odd));
console.log('Kandidaten: ' + best.length);
for (const b of best.slice(0, 10)) {
  console.log('start 0x' + b.start.toString(16) + '  u16<0x800=' + (100 * b.s.frac).toFixed(1) + '%  zero=' + (100 * b.s.zero).toFixed(1) + '%  odd=' + b.s.odd + '  len=' + b.s.len + '  ' + JSON.stringify(b.v));
}
