// r160o.js — Brute-Force, gefiltert: echte Buchstaben, Mindestentropie
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

const isLet = new Uint8Array(256);
for (let c = 0x41; c <= 0x5a; c++) isLet[c] = 1;
for (let c = 0x61; c <= 0x7a; c++) isLet[c] = 1;
const isLow = new Uint8Array(256);
for (let c = 0x61; c <= 0x7a; c++) isLow[c] = 1;
const isTxt = new Uint8Array(256);
for (const c of [0x20, 0x2e, 0x2c, 0x27, 0x21, 0x3f, 0x3a, 0x2d, 0x22, 0x28, 0x29]) isTxt[c] = 1;
for (let c = 0x30; c <= 0x39; c++) isTxt[c] = 1;

function ent(b, s, n) {
  const h = new Int32Array(256); for (let i = s; i < s + n; i++) h[b[i]]++;
  let H = 0; for (let i = 0; i < 256; i++) if (h[i]) { const p = h[i] / n; H -= p * Math.log2(p); }
  return H;
}
const files = [];
for (const n of ['505', '506', '507', '508', '509', '514', '515', '517']) files.push('D_SAVIOR/PROGRAM.' + n);
files.push('0BOOT.BIN');
const found = [];
for (const path of files) {
  const b = EU.readFile(path);
  for (let s = 0; s + 512 <= b.length; s += 256) {
    if (ent(b, s, 512) < 3.0) continue;
    let best = { sc: -1 };
    for (let k = 0; k < 256; k++) {
      let let_ = 0, txt = 0, low = 0;
      for (let i = s; i < s + 512; i++) {
        const c = b[i] ^ k;
        if (isLet[c]) { let_++; if (isLow[c]) low++; }
        if (isTxt[c]) txt++;
      }
      const sc = let_ - 0.5 * (512 - txt);
      if (sc > best.sc) best = { sc, k, let_, txt, low };
    }
    const r = best;
    if (r.let_ >= 0.55 * 512 && r.txt >= 0.85 * 512 && r.low >= 0.35 * r.let_) found.push({ path, s, ...r });
  }
}
found.sort((a, b) => b.sc - a.sc);
console.log('Treffer: ' + found.length);
for (const f of found.slice(0, 20)) console.log('  ' + f.path + ' @0x' + f.s.toString(16) + ' k=0x' + f.k.toString(16) + ' Buchstaben=' + f.let_ + ' Text=' + f.txt + ' klein=' + f.low);
for (const f of found.slice(0, 4)) {
  const b = EU.readFile(f.path);
  console.log('--- ' + f.path + ' @0x' + f.s.toString(16) + ' xor 0x' + f.k.toString(16) + ' ---');
  let out = '';
  for (let i = 0; i < 512; i++) { const c = b[f.s + i] ^ f.k; out += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.'; }
  for (let i = 0; i < 512; i += 96) console.log('  ' + out.slice(i, i + 96));
}
