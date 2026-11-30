// r292a.js — LZSS-Bruteforce auf dem 496-Block (Score: viele 0x00-Bytes = u16-Glyphcodes)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.496');

function lzss(src, { offBits, lenBits, msb, initByte, lenBias, flagPolarity }) {
  const dst = [];
  const ring = new Uint8Array(1 << offBits).fill(initByte);
  let r = (1 << offBits) - offBits - 1;
  let p = 0, bit = 0;
  const getBits = n => {
    let v = 0;
    for (let i = 0; i < n; i++) {
      if (p >= src.length) return -1;
      const b = (src[p] >> (msb ? 7 - bit : bit)) & 1;
      v = msb ? ((v << 1) | b) : (v | (b << i));
      if (++bit === 8) { bit = 0; p++; }
    }
    return v;
  };
  const cap = 65536;
  while (dst.length < cap && p < src.length) {
    const flag = getBits(8);
    if (flag < 0) break;
    for (let i = 0; i < 8 && dst.length < cap; i++) {
      const b = (flag >> (msb ? 7 - i : i)) & 1;
      const lit = flagPolarity ? b === 0 : b === 1;
      if (lit) {
        const v = getBits(8);
        if (v < 0) return dst;
        dst.push(v); ring[r] = v; r = (r + 1) & ((1 << offBits) - 1);
      } else {
        const off = getBits(offBits), len = getBits(lenBits);
        if (off < 0 || len < 0) return dst;
        let pos = (r - off - 1) & ((1 << offBits) - 1);
        for (let k = 0; k < len + lenBias; k++) {
          const v = ring[pos]; pos = (pos + 1) & ((1 << offBits) - 1);
          dst.push(v); ring[r] = v; r = (r + 1) & ((1 << offBits) - 1);
        }
      }
    }
  }
  return dst;
}
const variants = [];
for (const msb of [true, false]) for (const offBits of [8, 9, 10, 11, 12, 13]) for (const lenBits of [3, 4, 5]) for (const lenBias of [1, 2, 3]) for (const initByte of [0, 0x20]) for (const flagPolarity of [0, 1]) variants.push({ msb, offBits, lenBits, initByte, lenBias, flagPolarity });

const start = 0x2a000;
const src = d.slice(start);
let best = [];
for (const v of variants) {
  const out = lzss(src, v);
  if (out.length < 256) continue;
  let zeros = 0;
  for (let i = 0; i < out.length; i++) if (out[i] === 0) zeros++;
  const score = zeros / out.length;
  best.push({ score, v, len: out.length, zeroPct: (100 * score).toFixed(1) });
}
best.sort((a, b) => b.score - a.score);
for (const b of best.slice(0, 8)) console.log('Score ' + b.score.toFixed(3) + '  0x00=' + b.zeroPct + '%  len=' + b.len + '  ' + JSON.stringify(b.v));
