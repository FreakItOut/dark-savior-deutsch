// r283a.js — PROGRAM.496: Textbereich (u16-Glyphcodes) analysieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const a = EU.readFile('D_SAVIOR/PROGRAM.496');
const b = FR.readFile('D_SAVIOR/PROGRAM.496');

// Bereich bestimmen: laengster Abschnitt mit u16 < 0x500
function textRange(d) {
  let best = { start: 0, len: 0 }, cur = -1, len = 0;
  for (let p = 0x20000; p + 1 < d.length; p += 2) {
    const v = d.readUInt16BE(p);
    if (v < 0x500) { if (cur < 0) { cur = p; len = 0; } len += 2; if (len > best.len) best = { start: cur, len }; }
    else { cur = -1; }
  }
  return best;
}
const ra = textRange(a), rb = textRange(b);
console.log('EU Textbereich: 0x' + ra.start.toString(16) + '  Laenge 0x' + ra.len.toString(16));
console.log('FR Textbereich: 0x' + rb.start.toString(16) + '  Laenge 0x' + rb.len.toString(16));

const hist = new Map();
for (let p = ra.start; p < ra.start + ra.len; p += 2) {
  const v = a.readUInt16BE(p);
  hist.set(v, (hist.get(v) || 0) + 1);
}
const top = [...hist].sort((x, y) => y[1] - x[1]).slice(0, 24);
console.log('Haeufigste Codes: ' + top.map(([v, n]) => '0x' + v.toString(16) + '(' + n + ')').join(' '));
console.log('Verschiedene Codes: ' + hist.size);

// Rohauszug als Codefolge
console.log('\nEU ab 0x' + ra.start.toString(16) + ':');
for (let p = ra.start; p < Math.min(ra.start + 0x200, a.length); p += 32) {
  const row = [];
  for (let k = 0; k < 16; k++) row.push(a.readUInt16BE(p + k * 2).toString(16).padStart(3, '0'));
  console.log('  ' + p.toString(16) + '  ' + row.join(' '));
}
