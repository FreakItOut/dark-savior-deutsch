// r160n.js — Fenster-Bruteforce: bester Einzelbyte-XOR/Offset pro 512-B-Fenster
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

const SCORE = new Int8Array(256).fill(-2);
for (const c of [0x20]) SCORE[c] = 4;
for (const c of [0x2e, 0x2c, 0x27, 0x21, 0x3f, 0x3a, 0x2d]) SCORE[c] = 2;
for (let c = 0x41; c <= 0x5a; c++) SCORE[c] = 3;
for (let c = 0x61; c <= 0x7a; c++) SCORE[c] = 3;
for (let c = 0x30; c <= 0x39; c++) SCORE[c] = 2;
// 0 fuer Kontrollbytes, -2 fuer Muell

function bestKey(b, s, n) {
  let best = { k: 0, mode: 'xor', sc: -1e9 };
  for (let k = 0; k < 256; k++) {
    let a = 0, c = 0;
    for (let i = s; i < s + n; i++) { a += SCORE[b[i] ^ k]; c += SCORE[(b[i] + k) & 255]; }
    if (a > best.sc) best = { k, mode: 'xor', sc: a };
    if (c > best.sc) best = { k, mode: 'add', sc: c };
  }
  return { ...best, max: n * 4 };
}
const files = [];
for (const n of ['505', '506', '507', '508', '509', '514', '515', '517']) files.push(['D_SAVIOR/PROGRAM.' + n, 'D_SAVIOR/PROGRAM.' + n]);
files.push(['0BOOT.BIN', '0BOOT.BIN']);
for (let i = 0; i <= 200; i++) { const n = String(i).padStart(3, '0'); files.push(['PROGRAM.' + n, 'D_SAVIOR/PROGRAM.' + n]); }

const found = [];
for (const [label, path] of files) {
  let b; try { b = EU.readFile(path); } catch (e) { continue; }
  for (let s = 0; s + 512 <= b.length; s += 512) {
    const r = bestKey(b, s, 512);
    const ratio = r.sc / r.max;
    if (ratio > 0.62) found.push({ label, s, ratio, k: r.k, mode: r.mode });
  }
}
found.sort((a, b) => b.ratio - a.ratio);
console.log('Treffer mit >62% Textscore: ' + found.length);
for (const f of found.slice(0, 25)) {
  console.log('  ' + f.label + ' @0x' + f.s.toString(16) + '  ' + (100 * f.ratio).toFixed(1) + '%  ' + f.mode + ' 0x' + f.k.toString(16));
}
// Top-5 naeher ansehen
for (const f of found.slice(0, 5)) {
  const b = EU.readFile('D_SAVIOR/' + (f.label.startsWith('PROGRAM') ? f.label : f.label));
  console.log('--- ' + f.label + ' @0x' + f.s.toString(16) + ' (' + f.mode + ' 0x' + f.k.toString(16) + ') ---');
  let out = '';
  for (let i = 0; i < 512; i++) {
    const c = f.mode === 'xor' ? b[f.s + i] ^ f.k : (b[f.s + i] + f.k) & 255;
    out += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.';
  }
  for (let i = 0; i < 512; i += 96) console.log('  ' + out.slice(i, i + 96));
}
