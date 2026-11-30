// sscri.js — Der CRI-Cryption-Test: MSVC-rand-XOR mit Seed-Sweep
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');
const BLOCK = E.slice(0x1FC4, 0x1FC4 + 256);

// Die CRI-Cryption-Varianten:
// A) MSVC rand: seed = seed*0x343FD + 0x269EC3; der Key = (seed >> 16) & 0xFF
function decryptMSVC(src, seed0) {
  let s = seed0 >>> 0;
  const out = Buffer.alloc(src.length);
  for (let i = 0; i < src.length; i++) {
    s = (Math.imul(s, 0x343FD) + 0x269EC3) >>> 0;
    out[i] = src[i] ^ ((s >> 16) & 0xFF);
  }
  return out;
}
// Die Bewertung: die Werte im Text-Bereich (0x00-0x60 = die Glyph-Codes + Steuerung)
function score(b) {
  let s = 0;
  for (const x of b) if (x <= 0x60 && (x >= 0x01)) s++;
  return s;
}
console.log('=== Der MSVC-rand-Seed-Sweep (0..0x20000) ===');
let best = { sc: -1, seed: 0, out: null };
for (let seed = 0; seed < 0x20000; seed++) {
  const d = decryptMSVC(BLOCK, seed);
  const sc = score(d);
  if (sc > best.sc) { best = { sc, seed, out: d }; }
}
console.log('Der beste Seed: 0x' + best.seed.toString(16) + ', Score ' + best.sc + '/256');
console.log('Die ersten 64 B: ' + best.out.slice(0, 64).toString('hex').match(/.{2}/g).join(' '));
console.log('Als ASCII: ' + best.out.slice(0, 120).toString('latin1').replace(/[^\x20-\x7E]/g, '.'));

// Auch: die 64-bit-CRI-Variante (der moderne CRI-LCG)
function decryptCRI64(src, seed0) {
  let s = BigInt(seed0);
  const M = 0x5F2E3D1Dn, A = 0x7FFFFFFFn;
  const out = Buffer.alloc(src.length);
  for (let i = 0; i < src.length; i++) {
    s = (s * 0x5F5F5F5Fn + 0x12345678n) & 0xFFFFFFFFFFFFFFFFn;
    out[i] = src[i] ^ Number(s & 0xFFn);
  }
  return out;
}
