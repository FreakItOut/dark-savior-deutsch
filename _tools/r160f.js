// r160f.js — Satzstruktur im 507-Textsegment: Spaltenentropie & Wiederholungslaengen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.507');
const S = 0x1FC4, E = 0x1358A;

function colEnt(size, s, e) {
  const n = Math.floor((e - s) / size);
  const out = [];
  for (let c = 0; c < size; c++) {
    const h = new Int32Array(256);
    for (let r = 0; r < n; r++) h[b[s + r * size + c]]++;
    let H = 0;
    for (let i = 0; i < 256; i++) if (h[i]) { const p = h[i] / n; H -= p * Math.log2(p); }
    out.push(H);
  }
  const avg = out.reduce((a, x) => a + x, 0) / size;
  const mn = Math.min(...out), mx = Math.max(...out);
  const low = out.map((x, i) => [i, x]).filter(x => x[1] < avg - 0.5);
  return { n, avg, mn, mx, low };
}
for (const sz of [0x40, 0x50, 0x60, 0x80, 0x100, 0x200]) {
  const r = colEnt(sz, S, E);
  console.log('Satz=' + sz + ' (0x' + sz.toString(16) + '), Saetze=' + r.n + ': Spaltenentropie avg=' + r.avg.toFixed(2) +
    ' min=' + r.mn.toFixed(2) + ' max=' + r.mx.toFixed(2) + '  auffaellig: ' +
    (r.low.length ? r.low.slice(0, 10).map(x => x[0] + ':' + x[1].toFixed(2)).join(' ') : '-'));
}

// maximale Wiederholungslaengen: fuer jede Position laengstes Match zu fruehrerer Position (Fenster 64 KB)
console.log('=== Maximale Wiederholungen (EU-Segment) ===');
const win = 0x10000;
let best = [];
for (let i = S + 4; i < E; i++) {
  let L = 0;
  // nur bei den ersten 200 auffaelligen pruefen (teuer!)
  if (i > S + 4000) break;
}
// effizient: Hash auf 4-Byte, dann Laenge bestimmen
const idx = new Map();
let bestLen = 0, bestPair = null;
const lens = [];
for (let i = S; i + 4 <= E; i++) {
  const k = b.readUInt32BE(i);
  if (idx.has(k)) {
    for (const p of idx.get(k).slice(-8)) {
      let L = 0;
      while (i + L < E && b[p + L] === b[i + L] && L < 4096) L++;
      if (L >= 6) { lens.push(L); if (L > bestLen) { bestLen = L; bestPair = [p, i]; } }
    }
  }
  if (!idx.has(k)) idx.set(k, []);
  const a = idx.get(k); a.push(i); if (a.length > 8) a.shift();
}
lens.sort((x, y) => y - x);
console.log('Laengstes Match: ' + bestLen + ' B @0x' + bestPair[0].toString(16) + ' == 0x' + bestPair[1].toString(16) + ' (Abstand 0x' + (bestPair[1] - bestPair[0]).toString(16) + ')');
console.log('Top-20-Laengen: ' + lens.slice(0, 20).join(' '));
console.log('Anzahl Matches >=6: ' + lens.length + ' (>=8: ' + lens.filter(x => x >= 8).length + ', >=12: ' + lens.filter(x => x >= 12).length + ')');
// Zufalls-Erwartung fuer >=6 bei 71k Bytes: ~71110^2/2/256^6 = winzig
