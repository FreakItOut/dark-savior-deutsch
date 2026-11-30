// r160p.js — Wer greift auf den Dialog-Puffer 0x002D0000 / 0x002D03E8 zu?
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

const targets = [
  ['0x002D0000', 0x002D0000], ['0x002D03E0', 0x002D03E0], ['0x002D03E8', 0x002D03E8],
  ['0x002D0020', 0x002D0020], ['0x002D03E4', 0x002D03E4], ['0x002B9004', 0x002B9004],
];
function patterns(v) {
  return [
    { nm: 'BE', buf: Buffer.from([(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]) },
    { nm: 'LE', buf: Buffer.from([v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]) },
  ];
}
function scanBuf(b, label, wantAll) {
  for (const [tn, v] of targets) {
    for (const p of patterns(v)) {
      let idx = -1, c = 0;
      while ((idx = b.indexOf(p.buf, idx + 1)) >= 0) {
        c++;
        if (wantAll && c <= 8) console.log('  ' + label + ' ' + tn + ' (' + p.nm + ') @0x' + idx.toString(16));
        if (c > 8) break;
      }
      if (c && !wantAll) console.log('  ' + label + ' ' + tn + ' (' + p.nm + '): ' + c + ' Treffer');
      if (c && wantAll) console.log('  ' + label + ' ' + tn + ' (' + p.nm + '): ' + c + ' Treffer gesamt');
    }
  }
}
console.log('=== WRAM-H (Code) ===');
scanBuf(fs.readFileSync('_work/wramh.bin'), 'WRAMH', false);

console.log('=== PROGRAM-Dateien mit Code (Suche, nur Trefferzahl) ===');
const names = [];
for (let i = 0; i <= 520; i++) names.push(String(i).padStart(3, '0'));
const hits = [];
for (const n of names) {
  let b; try { b = EU.readFile('D_SAVIOR/PROGRAM.' + n); } catch (e) { continue; }
  for (const [tn, v] of targets) {
    for (const p of patterns(v)) {
      const idx = b.indexOf(p.buf);
      if (idx >= 0) hits.push({ f: n, tn, end: p.nm, at: idx });
    }
  }
}
for (const h of hits) console.log('  PROGRAM.' + h.f + '  ' + h.tn + ' (' + h.end + ')  @0x' + h.at.toString(16));
