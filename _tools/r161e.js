// r161e.js — Exakte Wiederholungsanalyse mit Abstands-Modulo (ECB-Signatur?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.507');

function analyze(label, S, E, minLen) {
  const idx = new Map();
  let best = { len: 0 };
  const dists = [];
  const runs = [];
  const covered = new Uint8Array(E - S);
  for (let i = S; i + 4 <= E; i++) {
    const k = b.readUInt32BE(i);
    const lst = idx.get(k);
    if (lst) {
      for (const p of lst) {
        let L = 0;
        const maxL = Math.min(E - i, i - p);
        while (L < maxL && b[p + L] === b[i + L]) L++;
        if (L >= minLen) {
          dists.push(i - p);
          runs.push({ p, i, L, d: i - p });
          for (let x = 0; x < L; x++) covered[i - x] = 1;
          if (L > best.len) best = { len: L, p, i, d: i - p };
        }
      }
      lst.push(i); if (lst.length > 12) lst.shift();
    } else idx.set(k, [i]);
  }
  const cov = covered.reduce((a, x) => a + x, 0);
  console.log('=== ' + label + ' (0x' + S.toString(16) + '-0x' + E.toString(16) + ', ' + (E - S) + ' B) ===');
  console.log('  Treffer >=' + minLen + ' B: ' + runs.length + ', laengstes ' + best.len + ' B @0x' + (best.p || 0).toString(16) + '==0x' + (best.i || 0).toString(16) + ' (Abstand 0x' + (best.d || 0).toString(16) + ')');
  console.log('  von Wiederholungen bedeckt: ' + cov + ' B (' + (100 * cov / (E - S)).toFixed(1) + '%)');
  // Abstands-Histogramm mod 8/16
  for (const m of [2, 4, 8, 16, 32, 80]) {
    const h = new Array(m).fill(0);
    for (const d of dists) h[d % m]++;
    console.log('    mod ' + m + ': ' + h.map((x, i) => i + ':' + (100 * x / Math.max(1, dists.length)).toFixed(0) + '%').join(' '));
  }
  // Top-5 laengste Wiederholungen mit Kontext
  runs.sort((a, c) => c.L - a.L);
  for (const r of runs.slice(0, 5)) {
    console.log('  L=' + r.L + ' d=0x' + r.d.toString(16) + ' @0x' + r.p.toString(16) + '<->0x' + r.i.toString(16) +
      '  ' + b.slice(r.p, r.p + Math.min(16, r.L)).toString('hex'));
  }
}
analyze('Textbereich Anfang', 0x1FC4, 0x4000, 8);
analyze('Textbereich gesamt', 0x1FC4, 0x1358A, 10);
analyze('Grafikbereich', 0xC000, 0x10000, 10);
