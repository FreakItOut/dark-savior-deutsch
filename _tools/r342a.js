// r342a.js — PROGRAM.004: geaenderte Bereiche DE vs EU auflisten
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const a = DE.readFile('D_SAVIOR/PROGRAM.004');
const b = EU.readFile('D_SAVIOR/PROGRAM.004');
console.log('Groesse DE=' + a.length + ' EU=' + b.length);
// geaenderte Bereiche zusammenfassen
const runs = [];
let start = -1;
for (let i = 0; i < Math.min(a.length, b.length); i++) {
  if (a[i] !== b[i]) { if (start < 0) start = i; }
  else if (start >= 0) { runs.push([start, i - 1]); start = -1; }
}
if (start >= 0) runs.push([start, Math.min(a.length, b.length) - 1]);
// kleine Luecken (<=8) zusammenfassen
const merged = [];
for (const r of runs) {
  const last = merged[merged.length - 1];
  if (last && r[0] - last[1] <= 8) last[1] = r[1];
  else merged.push([r[0], r[1]]);
}
console.log('Geaenderte Bereiche: ' + merged.length);
for (const [s, e] of merged) console.log('  0x' + s.toString(16) + '..0x' + e.toString(16) + '  (' + (e - s + 1) + ' B)');

// Baumtabelle: Originalbereich bestimmen
const offs = [];
for (let c = 0; c < 132; c++) offs.push({ c, off: b.readUInt16BE(0x255dc + c * 2) });
const used = offs.filter((o) => o.off !== 0);
console.log('\nOriginal: ' + used.length + ' Baeume, erste Offset 0x' + Math.min(...used.map((o) => o.off)).toString(16) +
  ', letzte 0x' + Math.max(...used.map((o) => o.off)).toString(16));
// Ende des letzten Baumes: naechster Offset oder Dateiende
const sorted = [...new Set(used.map((o) => o.off))].sort((x, y) => x - y);
let lastStart = sorted[sorted.length - 1];
console.log('Letzter Baum beginnt bei 0x' + lastStart.toString(16) + ' (Bankoffset).');
// Bankbasis = 0x2B9000 -> Datei = bank - 0x2B9000 + 0x2000 ? pruefen anhand bekannter Baumtabelle
// Baumdaten liegen ab Datei 0x256E6, also Datei = 0x256E6 + (off - ersterOff)
const firstOff = Math.min(...sorted);
console.log('Baumdaten Datei: 0x' + (0x256e6 + (lastStart - firstOff)).toString(16) + ' .. ');
