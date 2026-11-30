// r161l.js — Spalten-Entropie (Offset modulo N): gemeinsamer positionsabhaengiger Keystream?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

function colEnt(b, s, e, N) {
  const cols = [];
  let tot = 0;
  for (let c = 0; c < N; c++) {
    const h = new Int32Array(256);
    let n = 0;
    for (let i = s + c; i < e; i += N) { h[b[i]]++; n++; }
    let H = 0;
    for (let k = 0; k < 256; k++) if (h[k]) { const p = h[k] / n; H -= p * Math.log2(p); }
    cols.push({ H, n });
    tot += H;
  }
  return tot / N;
}
function scan(label, b, s, e) {
  console.log('=== ' + label + ' (0x' + s.toString(16) + '-0x' + e.toString(16) + ') ===');
  let best = [];
  for (const N of [8, 16, 18, 32, 64, 100, 128, 160, 200, 0xC8, 0xFD, 0xA3, 0x64, 0xE6, 0x14A, 0xF0, 0xA0, 0xA6, 0x100, 0x180, 0x200, 0x280, 0x300]) {
    const H = colEnt(b, s, e, N);
    best.push({ N, H });
  }
  best.sort((a, c) => a.H - c.H);
  for (const x of best) console.log('  N=' + x.N + ' (0x' + x.N.toString(16) + '): Spalten-Entropie=' + x.H.toFixed(3));
}
const f514 = EU.readFile('D_SAVIOR/PROGRAM.514');
const f515 = EU.readFile('D_SAVIOR/PROGRAM.515');
const f507 = EU.readFile('D_SAVIOR/PROGRAM.507');
scan('PROGRAM.514 Nutzdaten', f514, 0xAC, f514.length);
scan('PROGRAM.515 Nutzdaten', f515, 0x7C, f515.length);
scan('PROGRAM.507 Skript', f507, 0x1FC4, 0x1358A);
