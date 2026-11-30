// lzbrute2.js — LZSS-Brute mit dem OUTPUT-RELATIVEN Fenster (der Standard!)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');

const ST = 8134;
const DATA = E.slice(ST, ST + 4096);

function entropy(out) {
  if (!out.length) return 8;
  const h = new Array(256).fill(0);
  for (const v of out) h[v]++;
  let e = 0;
  for (const c of h) if (c) { const p = c / out.length; e -= p * Math.log2(p); }
  return e;
}

// LZSS mit dem output-relativen Fenster
function lzss(data, params) {
  const { literalBit, offBits, lenBits, lenAdd, offAdd } = params;
  const out = [];
  let p = 0, guard = 0;
  while (p < data.length && guard++ < 200000) {
    const flag = data[p++];
    for (let bit = 7; bit >= 0 && p < data.length; bit--) {
      const isLit = ((flag >> bit) & 1) === literalBit;
      if (isLit) {
        out.push(data[p++]);
      } else {
        if (p + 1 >= data.length) return { out, ok: false };
        const m0 = data[p++], m1 = data[p++];
        const packed = (m0 << 8) | m1;
        let o = 0, l = 0, bitpos = 0;
        for (let k = 0; k < offBits; k++) { o = (o << 1) | ((packed >> (15 - bitpos)) & 1); bitpos++; }
        for (let k = 0; k < lenBits; k++) { l = (l << 1) | ((packed >> (15 - bitpos)) & 1); bitpos++; }
        const copyLen = l + params.lenAdd;
        const src = out.length - o - params.offAdd; // output-relativ!
        if (src < 0) return { out, ok: false };
        for (let k = 0; k < copyLen; k++) out.push(out[src + k]);
      }
    }
  }
  return { out, ok: true };
}

const results = [];
for (const literalBit of [1, 0]) {
  for (const [offBits, lenBits] of [[11, 5], [12, 4], [10, 6], [4, 12], [8, 8], [6, 10]]) {
    if (offBits + lenBits !== 16) continue;
    for (const lenAdd of [1, 2, 3]) {
      for (const offAdd of [0, 1]) {
        const r = lzss(DATA, { literalBit, offBits, lenBits, lenAdd, offAdd });
        results.push({ params: { literalBit, offBits, lenBits, lenAdd, offAdd }, outLen: r.out.length, entropy: entropy(r.out) });
      }
    }
  }
}
const valid = results.filter(r => r.outLen >= 2000);
valid.sort((a, b2) => a.entropy - b2.entropy);
console.log('Die VALIDEN (output-relativ, outLen >= 2000):');
for (const r of valid.slice(0, 20)) {
  const p = r.params;
  console.log('  lit=' + p.literalBit + ' off=' + p.offBits + ' len=' + p.lenBits + ' lenAdd=' + p.lenAdd + ' offAdd=' + p.offAdd +
    ' → outLen=' + r.outLen + ' H=' + r.entropy.toFixed(2));
}
console.log('valide: ' + valid.length + ' / ' + results.length);
