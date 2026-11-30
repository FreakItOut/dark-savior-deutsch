// r160z.js — Positionsabhaengige Chiffren & Bit-Transformationen testen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

const isLet = new Uint8Array(256), isTxt = new Uint8Array(256);
for (let c = 0x41; c <= 0x5a; c++) isLet[c] = 1;
for (let c = 0x61; c <= 0x7a; c++) isLet[c] = 1;
for (const c of [0x20, 0x2e, 0x2c, 0x27, 0x21, 0x3f, 0x3a, 0x2d, 0x22]) isTxt[c] = 1;
for (let c = 0x30; c <= 0x39; c++) isTxt[c] = 1;

const bitrev = new Uint8Array(256);
for (let i = 0; i < 256; i++) { let v = 0; for (let b = 0; b < 8; b++) if (i & (1 << b)) v |= 1 << (7 - b); bitrev[i] = v; }
const nibswap = new Uint8Array(256);
for (let i = 0; i < 256; i++) nibswap[i] = ((i << 4) | (i >> 4)) & 255;

const trans = [
  ['raw', (v) => v],
  ['xor80', (v) => v ^ 0x80],
  ['not', (v) => v ^ 0xff],
  ['bitrev', (v) => bitrev[v]],
  ['nibswap', (v) => nibswap[v]],
  ['add20', (v) => (v + 0x20) & 255],
  ['sub20', (v) => (v - 0x20) & 255],
  ['bitrev_xor80', (v) => bitrev[v] ^ 0x80],
];

// positionabhaengig: XOR/SUB mit f(i)
const poss = [
  ['xorIdx8', (i, v) => v ^ (i & 255)],
  ['subIdx8', (i, v) => (v - (i & 255)) & 255],
  ['xorIdx16lo', (i, v) => v ^ ((i >> 1) & 255)],
  ['xorBase+idx', (i, v) => v ^ ((0x2b9000 + i) & 255)],
  ['xorBaseHigh', (i, v) => v ^ (((0x2b9000 + i) >> 8) & 255)],
  ['xorIdxNeg', (i, v) => v ^ ((-i) & 255)],
];

function score(b, s, n, f, posf) {
  let let_ = 0, txt = 0;
  for (let i = 0; i < n; i++) { const c = posf ? f(i, b[s + i]) : f(b[s + i]); if (isLet[c]) let_++; if (isTxt[c]) txt++; }
  return { let_, txt };
}
const files = ['D_SAVIOR/PROGRAM.507', 'D_SAVIOR/PROGRAM.508', 'D_SAVIOR/PROGRAM.509', 'D_SAVIOR/PROGRAM.517'];
const results = [];
for (const path of files) {
  const b = EU.readFile(path);
  for (let s = 0; s + 512 <= b.length; s += 512) {
    for (const [nm, f] of trans) {
      const r = score(b, s, 512, f);
      if (r.let_ > 0.62 * 512 && r.txt > 0.8 * 512) results.push({ path, s, nm, mode: 'byte', ...r });
    }
    for (const [nm, f] of poss) {
      const r = score(b, s, 512, f, true);
      if (r.let_ > 0.62 * 512 && r.txt > 0.8 * 512) results.push({ path, s, nm, mode: 'pos', ...r });
    }
  }
}
results.sort((a, b) => b.let_ - a.let_);
console.log('Treffer: ' + results.length);
for (const r of results.slice(0, 20)) console.log('  ' + r.path + ' @0x' + r.s.toString(16) + ' ' + r.nm + ' (' + r.mode + ') Buchstaben=' + r.let_ + ' Text=' + r.txt);
