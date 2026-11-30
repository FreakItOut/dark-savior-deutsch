// r293a.js — LZSS-Bruteforce mit besserem Score (u16 < 0x800, Low-Bytes variieren)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.496');
function lzss(src, { offBits, lenBits, msb, initByte, lenBias, flagPolarity }) {
  const dst = [];
  const ring = new Uint8Array(1 << offBits).fill(initByte);
  let r = (1 << offBits) - offBits - 1, p = 0, bit = 0;
  const getBits = n => { let v = 0; for (let i = 0; i < n; i++) { if (p >= src.length) return -1; const b = (src[p] >> (msb ? 7 - bit : bit)) & 1; v = msb ? ((v << 1) | b) : (v | (b << i)); if (++bit === 8) { bit = 0; p++; } } return v; };
  const cap = 32768;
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
  if (out.length < 512) return null;
  let small = 0, tot = 0;
  const oddSet = new Set();
  for (let i = 0; i + 1 < out.length; i += 2) { const v = (out[i] << 8) | out[i + 1]; if (v < 0x800) small++; tot++; oddSet.add(out[i + 1]); }
  return { frac: small / tot, odd: oddSet.size, len: out.length, zeros: out.filter(x => x === 0).length / out.length };
}
const variants = [];
for (const msb of [true, false]) for (const offBits of [8, 9, 10, 11, 12, 13]) for (const lenBits of [3, 4, 5]) for (const lenBias of [1, 2, 3]) for (const initByte of [0, 0x20]) for (const flagPolarity of [0, 1]) variants.push({ msb, offBits, lenBits, initByte, lenBias, flagPolarity });
const src = d.slice(0x2a000);
const res = [];
for (const v of variants) {
  const out = lzss(src, v);
  const s = score(out);
  if (s) res.push({ s, v });
}
res.sort((a, b) => (b.s.frac - a.s.frac) || (b.s.odd - a.s.odd));
for (const r of res.slice(0, 8)) {
  console.log('u16<0x800: ' + (100 * r.s.frac).toFixed(1) + '%  oddDistinct=' + r.s.odd + '  zeros=' + (100 * r.s.zeros).toFixed(1) + '%  len=' + r.s.len + '  ' + JSON.stringify(r.v));
}
