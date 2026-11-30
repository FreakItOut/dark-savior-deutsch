// r162a.js — Satzbreiten-Detektor: Spalten-Entropie pro Kandidaten-Stride
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));

function colStats(b, s, e, N) {
  const cols = [];
  for (let c = 0; c < N; c++) {
    const h = new Int32Array(256);
    let n = 0;
    for (let i = s + c; i < e; i += N) { h[b[i]]++; n++; }
    let H = 0, maxf = 0, distinct = 0;
    for (let k = 0; k < 256; k++) if (h[k]) { distinct++; const p = h[k] / n; H -= p * Math.log2(p); if (h[k] > maxf) maxf = h[k]; }
    cols.push({ c, H, n, distinct, maxp: maxf / n });
  }
  return cols;
}
function scan(label, b, s, e) {
  console.log('=== ' + label + ' (0x' + s.toString(16) + '-0x' + e.toString(16) + ', ' + (e - s) + ' B) ===');
  const res = [];
  for (let N = 2; N <= 64; N++) {
    const cols = colStats(b, s, e, N);
    const low = cols.filter(x => x.H < 2.5 && x.n >= 8).length;
    const minH = Math.min(...cols.filter(x => x.n >= 8).map(x => x.H));
    res.push({ N, low, minH });
  }
  res.sort((a, c) => (c.low - a.low) || (a.minH - c.minH));
  for (const r of res.slice(0, 12)) console.log('  N=' + r.N + ': Spalten mit H<2.5: ' + r.low + ', minH=' + r.minH.toFixed(2));
  // Detail fuer die besten 3
  for (const r of res.slice(0, 3)) {
    const cols = colStats(b, s, e, r.N);
    console.log('  --- N=' + r.N + ' Spalten H ---');
    console.log('    ' + cols.map(x => x.c + ':' + x.H.toFixed(1)).join(' '));
  }
}
const f514 = EU.readFile('D_SAVIOR/PROGRAM.514');
const f515 = EU.readFile('D_SAVIOR/PROGRAM.515');
scan('PROGRAM.514 Nutzdaten', f514, 0xAC, f514.length);
scan('PROGRAM.515 Nutzdaten', f515, 0x7C, f515.length);
scan('PROGRAM.507 Skript', EU.readFile('D_SAVIOR/PROGRAM.507'), 0x1FC4, 0x1358A);
