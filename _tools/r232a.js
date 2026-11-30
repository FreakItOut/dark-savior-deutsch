// r232a.js — 514/515: LZSS-Varianten testen (Output auf Text pruefen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));

function lzss(src, { offBits, lenBits, msb, initByte, lenBias }) {
  const dst = [];
  const ring = new Uint8Array(1 << offBits).fill(initByte === undefined ? 0 : initByte);
  let r = (1 << offBits) - offBits - 1;
  let bitPos = 0; // liest vom Anfang; Flags als Block von 8
  let p = 0;
  const getBits = n => {
    let v = 0;
    for (let i = 0; i < n; i++) {
      if (p >= src.length) return -1;
      const b = (src[p] >> (msb ? 7 - bitPos : bitPos)) & 1;
      v = msb ? ((v << 1) | b) : (v | (b << i));
      if (++bitPos === 8) { bitPos = 0; p++; }
    }
    return v;
  };
  const maxOut = 1 << 16;
  while (dst.length < maxOut && p < src.length) {
    const flag = getBits(8);
    if (flag < 0) break;
    for (let i = 0; i < 8 && dst.length < maxOut; i++) {
      const bit = (flag >> (msb ? 7 - i : i)) & 1;
      if (bit === 1) {
        const v = getBits(8);
        if (v < 0) return dst;
        dst.push(v);
        ring[r] = v; r = (r + 1) & ((1 << offBits) - 1);
      } else {
        const off = getBits(offBits);
        const len = getBits(lenBits);
        if (off < 0 || len < 0) return dst;
        let pos = (r - off - 1) & ((1 << offBits) - 1);
        for (let k = 0; k < len + lenBias; k++) {
          const v = ring[pos];
          pos = (pos + 1) & ((1 << offBits) - 1);
          dst.push(v);
          ring[r] = v; r = (r + 1) & ((1 << offBits) - 1);
        }
      }
    }
  }
  return dst;
}
function score(d) {
  if (!d.length) return 0;
  let pr = 0;
  for (const b of d) if ((b >= 32 && b < 127) || b === 10 || b === 13) pr++;
  return pr / d.length;
}
const variants = [];
for (const msb of [true, false]) for (const offBits of [12, 11, 13]) for (const lenBits of [4, 5, 3]) for (const lenBias of [2, 3, 1]) variants.push({ msb, offBits, lenBits, lenBias });

for (const [tag, F] of [['EU', EU], ['FR', FR]]) {
  for (const f of ['514', '515']) {
    const d = F.readFile('D_SAVIOR/PROGRAM.' + f);
    const starts = f === '514' ? [0xAC, 0x83A, 0x113C] : [0x7C, 0x836, 0xF6E];
    let best = { s: 0 };
    for (const st of starts) {
      const src = d.slice(st);
      for (const v of variants) {
        const out = lzss(src, v);
        const s = score(out);
        if (s > best.s) best = { s, v, st, out };
      }
    }
    console.log(tag + ' ' + f + '  bester Score ' + best.s.toFixed(3) + '  ' + JSON.stringify(best.v) + '  ab 0x' + (best.st || 0).toString(16));
    if (best.out) {
      const txt = Buffer.from(best.out.slice(0, 200)).toString('latin1').replace(/[^\x20-\x7e]/g, '.');
      console.log('   ' + JSON.stringify(txt));
    }
  }
}
