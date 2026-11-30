// charset505.js — FR Script @33053..36001: Histogramm der Char-Codes + Muster
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const A = eu.readFile('D_SAVIOR/PROGRAM.505'), F = fr.readFile('D_SAVIOR/PROGRAM.505');

const ST = 33053, EN = 36010;
// 1. Histogramm FR in Region
const hA = [], hF = [];
const H = new Array(256).fill(0), HF = new Array(256).fill(0);
for (let o = ST; o < EN; o++) { H[A[o]]++; HF[F[o]]++; }
console.log('Byte-Werte 0x80..0xff EU/FR (Anzahl):');
for (let v = 0x80; v < 0x100; v++) {
  if (H[v] || HF[v]) console.log('  ' + v.toString(16).padStart(2, '0') + ': EU=' + H[v] + ' FR=' + HF[v]);
}
// unter 0x80 zusammenfassen
function bucket(h) { let s = []; for (let v = 0; v < 0x80; v++) if (h[v]) s.push(v.toString(16) + ':' + h[v]); return s.join(' '); }
console.log('Bytes <0x80 EU: ' + bucket(H));
console.log('Bytes <0x80 FR: ' + bucket(HF));

// 2. FR: Zeichen-Ausdruck: dump ohne Command-Bytes (nur >= 0x80 Sequenzen)
function stream(b, tag) {
  console.log('== ' + tag + ' Char-Runs (>=0x80, >=4 aufeinanderfolgend) ==');
  let run = [], start = 0;
  for (let o = ST; o < EN; o++) {
    if (b[o] >= 0x80) { if (!run.length) start = o; run.push(b[o]); }
    else {
      if (run.length >= 4) {
        let s = '@' + start + ': ';
        for (const c of run) s += c.toString(16) + ' ';
        console.log(s);
      }
      run = [];
    }
  }
}
stream(A, 'EU');
stream(F, 'FR');
