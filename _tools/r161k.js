// r161k.js — Alignment-Karte EU vs FR pro Chunk: gleich = Kommando, verschieden = Text
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));

function chunks(b) {
  // 16 Zeiger ab 0x6C (514) bzw. 0x54 (515) - wir suchen die Zeigerkette selbst
  const out = [];
  for (let o = 0x40; o < 0xC0; o += 4) {
    const v = b.readUInt32BE(o);
    if (v >= 0x2B9000 && v < 0x2B9000 + b.length) out.push({ at: o, off: v - 0x2B9000 });
  }
  return out;
}
for (const nm of ['514', '515']) {
  const a = EU.readFile('D_SAVIOR/PROGRAM.' + nm);
  const b = FR.readFile('D_SAVIOR/PROGRAM.' + nm);
  const ca = chunks(a), cb = chunks(b);
  console.log('=========== PROGRAM.' + nm + ' ===========');
  console.log('  Chunk-Zeiger EU: ' + ca.map(x => '0x' + x.off.toString(16)).join(' '));
  console.log('  Chunk-Zeiger FR: ' + cb.map(x => '0x' + x.off.toString(16)).join(' '));
  const n = Math.min(ca.length, cb.length);
  for (let i = 0; i < n; i++) {
    const s = ca[i].off, t = cb[i].off;
    const len = Math.min(i + 1 < n ? ca[i + 1].off : a.length, i + 1 < n ? cb[i + 1].off : b.length) - Math.max(s, t);
    const L = Math.min(len, 0x800);
    let eq = 0;
    const runs = [];
    let cur = null;
    for (let k = 0; k < L; k++) {
      const same = a[s + k] === b[t + k];
      if (same) eq++;
      if (!same) { if (!cur) cur = { s: k, n: 0 }; cur.n++; }
      else if (cur) { runs.push(cur); cur = null; }
    }
    if (cur) runs.push(cur);
    runs.sort((x, y) => y.n - x.n);
    console.log('  Chunk ' + i + ' (EU 0x' + s.toString(16) + ', FR 0x' + t.toString(16) + ', verglichen 0x' + L.toString(16) + '): gleich ' + (100 * eq / L).toFixed(1) + '%');
    console.log('    groesste Diff-Runs: ' + runs.slice(0, 8).map(r => '@+' + r.s.toString(16) + ':' + r.n).join(' '));
  }
}
// Speziell: Zeichenkette in Chunk 0 suchen -> zusammenhaengender Text?
const a = EU.readFile('D_SAVIOR/PROGRAM.514');
const b = FR.readFile('D_SAVIOR/PROGRAM.514');
console.log('=== 514 Chunk 0: Gleichheits-Maske (0xAC-0x400), 1=gleich ===');
let line = '';
for (let k = 0; k < 0x354; k++) {
  line += (a[0xAC + k] === b[0xAC + k] ? '=' : '.');
  if (k % 96 === 95) { console.log('  +0x' + (k - 95).toString(16).padStart(3, '0') + ' ' + line); line = ''; }
}
if (line) console.log('  ' + line);
