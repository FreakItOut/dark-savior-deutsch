// r160e.js — Die 960-Byte-Diffs: steckt dort Klartext?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));

function vis(b, s, n) {
  let h = '', a = '';
  for (let k = s; k < s + n; k++) {
    h += b[k].toString(16).padStart(2, '0') + ' ';
    const c = b[k];
    a += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.';
  }
  return h.padEnd(n * 3) + ' | ' + a;
}
function showDiff(nm, from, to, win) {
  const a = EU.readFile(nm), b = FR.readFile(nm);
  console.log('=== ' + nm + ' Diffs im Bereich 0x' + from.toString(16) + '-0x' + to.toString(16) + ' ===');
  // alle Diff-Positionen + Kontext
  const pos = [];
  for (let i = from; i <= Math.min(to, a.length - 1); i++) if (a[i] !== b[i]) pos.push(i);
  console.log('Diff-Bytes: ' + pos.length);
  let shown = 0;
  for (let i = 0; i < pos.length && shown < 6; i++) {
    const p = pos[i];
    if (i > 0 && pos[i - 1] >= p - 4) continue;
    const s = Math.max(0, p - 0x20);
    console.log('--- bei 0x' + p.toString(16) + ' ---');
    console.log('EU: ' + vis(a, s, 0x60));
    console.log('FR: ' + vis(b, s, 0x60));
    shown++;
  }
}
showDiff('D_SAVIOR/PROGRAM.008', 0x1c000, 0x1d400, 0x60);
showDiff('D_SAVIOR/PROGRAM.098', 0x22f00, 0x23300, 0x60);
showDiff('D_SAVIOR/PROGRAM.046', 0x14400, 0x14500, 0x60);

// ASCII-Strings im EU-PROGRAM.008
const a = EU.readFile('D_SAVIOR/PROGRAM.008');
console.log('=== ASCII-Strings (>=6) in PROGRAM.008, erste 40 ===');
let run = '', start = 0, c = 0;
for (let i = 0; i <= a.length && c < 40; i++) {
  const ch = i < a.length ? a[i] : 0;
  if (ch >= 32 && ch < 127) { if (!run) start = i; run += String.fromCharCode(ch); }
  else { if (run.length >= 6) { console.log('  0x' + start.toString(16) + ': ' + run); c++; } run = ''; }
}
