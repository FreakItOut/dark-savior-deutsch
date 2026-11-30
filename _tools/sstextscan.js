// sstextscan.js — Der Textzeilen-Struktur-Scan: das Leerzeichen-Muster im VRAM
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;

// Das Textzeilen-Muster: die ~30+ u16 = viele Wiederholungen EINES Werts (das Leerzeichen!)
// + mindestens 8 DISTINCT andere Werte
console.log('=== Der Textzeilen-Scan (das 40-u16-Fenster) ===');
const lines = [];
for (let off = 0; off + 80 <= 0x80000; off += 2) {
  const cnt = new Map();
  for (let k = 0; k < 40; k++) {
    const v = ss[VRAM + off + k * 2] | (ss[VRAM + off + k * 2 + 1] << 8);
    cnt.set(v, (cnt.get(v) || 0) + 1);
  }
  const sorted = [...cnt.entries()].sort((a, b) => b[1] - a[1]);
  if (sorted.length < 9) continue;
  const [mode, modeCnt] = sorted[0];
  if (modeCnt < 12) continue;
  if (modeCnt > 30) continue;
  lines.push({ off, mode, modeCnt, distinct: sorted.length });
}
console.log('Die Zeilen-Kandidaten: ' + lines.length);

// Die Dedupe + die Ausgabe der Werte
let prev = -999;
let shown = 0;
for (const L of lines) {
  if (L.off - prev < 0x28) continue;
  prev = L.off;
  const vals = [];
  for (let k = 0; k < 40; k++) vals.push(ss[VRAM + L.off + k * 2] | (ss[VRAM + L.off + k * 2 + 1] << 8));
  const hex = vals.map(v => v.toString(16).padStart(4, '0')).join(' ');
  console.log('  @0x' + L.off.toString(16) + ' (mode=0x' + L.mode.toString(16) + ' ×' + L.modeCnt + ', ' + L.distinct + ' distinct):');
  console.log('    ' + hex);
  if (++shown >= 25) { console.log('  ...'); break; }
}
