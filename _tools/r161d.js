// r161d.js — Differential-Codierung testen (XOR/Differenz zu C[i-k])
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

const isLet = new Uint8Array(256), isTxt = new Uint8Array(256);
for (let c = 0x41; c <= 0x5a; c++) isLet[c] = 1;
for (let c = 0x61; c <= 0x7a; c++) isLet[c] = 1;
for (const c of [0x20, 0x2e, 0x2c, 0x27, 0x21, 0x3f, 0x3a, 0x2d, 0x22]) isTxt[c] = 1;
for (let c = 0x30; c <= 0x39; c++) isTxt[c] = 1;

const ops = [];
for (const k of [1, 2, 3, 4]) {
  ops.push(['xorPrev' + k, (b, i) => b[i] ^ b[i - k]]);
  ops.push(['subPrev' + k, (b, i) => (b[i] - b[i - k]) & 255]);
  ops.push(['xorNext' + k, (b, i) => b[i] ^ b[i + k]]);
  ops.push(['subNext' + k, (b, i) => (b[i] - b[i + k]) & 255]);
}

const files = ['D_SAVIOR/PROGRAM.507', 'D_SAVIOR/PROGRAM.508', 'D_SAVIOR/PROGRAM.509', 'D_SAVIOR/PROGRAM.517'];
const res = [];
for (const path of files) {
  const b = EU.readFile(path);
  for (const [nm, f] of ops) {
    // global ueber den Textbereich
    for (let s = 8; s + 512 < b.length; s += 512) {
      let let_ = 0, txt = 0;
      for (let i = s; i < s + 512; i++) { const c = f(b, i); if (isLet[c]) let_++; if (isTxt[c]) txt++; }
      if (let_ > 0.62 * 512 && txt > 0.8 * 512) res.push({ path, s, nm, let_, txt });
    }
  }
}
res.sort((a, b) => b.let_ - a.let_);
console.log('Treffer: ' + res.length);
for (const r of res.slice(0, 15)) console.log('  ' + r.path + ' @0x' + r.s.toString(16) + ' ' + r.nm + ' Buchstaben=' + r.let_);

// Zusatz: Nibble-Transposition (Ober-/Unternibbles getrennt) pruefen
const b = EU.readFile('D_SAVIOR/PROGRAM.507');
function ent(arr) {
  const h = new Int32Array(256); for (const x of arr) h[x]++;
  let H = 0; for (let i = 0; i < 256; i++) if (h[i]) { const p = h[i] / arr.length; H -= p * Math.log2(p); } return H;
}
const seg = b.slice(0x1FC4, 0x1358A);
const even = [], odd = [];
for (let i = 0; i < seg.length; i++) (i % 2 ? odd : even).push(seg[i]);
console.log('Entropie gerade Bytes=' + ent(even).toFixed(3) + '  ungerade=' + ent(odd).toFixed(3) + '  gesamt=' + ent(seg).toFixed(3));
const hi = [], lo = [];
for (const x of seg) { hi.push(x >> 4); lo.push(x & 15); }
console.log('Nibble-Entropie: high=' + ent(hi).toFixed(3) + ' low=' + ent(lo).toFixed(3) + ' (max 4.0)');
