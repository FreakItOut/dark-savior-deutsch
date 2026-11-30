// r162e.js — Spalten-Scan mit Maximalanteil: 17-Byte-Satzstruktur
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

function colStats(b, s, e, N) {
  const cols = [];
  for (let c = 0; c < N; c++) {
    const h = new Int32Array(256);
    let n = 0;
    for (let i = s + c; i < e; i += N) { h[b[i]]++; n++; }
    let best = 0, bestV = 0, H = 0, distinct = 0;
    for (let k = 0; k < 256; k++) if (h[k]) { distinct++; const p = h[k] / n; H -= p * Math.log2(p); if (p > best) { best = p; bestV = k; } }
    cols.push({ c, n, H, distinct, maxp: best, top: bestV });
  }
  return cols;
}
function scan(label, b, s, e) {
  console.log('=== ' + label + ' ===');
  const res = [];
  for (let N = 2; N <= 80; N++) {
    const cols = colStats(b, s, e, N);
    const maxp = Math.max(...cols.map(x => x.maxp));
    res.push({ N, maxp });
  }
  res.sort((a, c) => c.maxp - a.maxp);
  console.log('  Top-Strides nach Maximalanteil einer Spalte:');
  for (const r of res.slice(0, 10)) console.log('    N=' + r.N + ' (0x' + r.N.toString(16) + '): maxp=' + (100 * r.maxp).toFixed(1) + '%');
  const best = res[0];
  const cols = colStats(b, s, e, best.N);
  console.log('  --- N=' + best.N + ' im Detail ---');
  for (const c of cols) {
    console.log('    Spalte ' + String(c.c).padStart(2) + ': maxp=' + (100 * c.maxp).toFixed(1) + '% (Wert 0x' + c.top.toString(16).padStart(2, '0') + '), H=' + c.H.toFixed(2) + ', distinct=' + c.distinct);
  }
  return best.N;
}
const f514 = EU.readFile('D_SAVIOR/PROGRAM.514');
const f515 = EU.readFile('D_SAVIOR/PROGRAM.515');
const f507 = EU.readFile('D_SAVIOR/PROGRAM.507');
const n1 = scan('PROGRAM.514 Nutzdaten', f514, 0xAC, f514.length);
const n2 = scan('PROGRAM.515 Nutzdaten', f515, 0x7C, f515.length);
const n3 = scan('PROGRAM.507 Skript', f507, 0x1FC4, 0x1358A);
