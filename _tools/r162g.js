// r162g.js — Die 17-Byte-Saetze: Umgebung der Null-Tripel
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.514');
const hits = [];
for (let i = 16; i + 3 * 17 + 16 < b.length; i++) {
  if (b[i] === 0 && b[i + 17] === 0 && b[i + 34] === 0) hits.push(i);
}
// benachbarte Hits gruppieren
const groups = [];
let cur = null;
for (const h of hits) {
  if (cur && h - cur.e <= 3) cur.e = h;
  else { cur = { s: h, e: h }; groups.push(cur); }
}
console.log('Null-Tripel: ' + hits.length + ', Gruppen: ' + groups.length);
console.log('=== 12 Gruppen mit Kontext (jeweils 40 B ab -10) ===');
for (const g of groups.slice(0, 12)) {
  const s = g.s - 10;
  let h = '', a = '';
  for (let k = s; k < s + 44; k++) {
    h += b[k].toString(16).padStart(2, '0') + ' ';
    const c = b[k]; a += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.';
  }
  console.log('@0x' + g.s.toString(16) + ' (Spanne ' + (g.e - g.s + 1) + '):');
  console.log('   ' + h);
  console.log('   ' + a);
}
// Wie viele der Gruppen haben mehr als 1 Position?
const hist = {};
for (const g of groups) hist[g.e - g.s + 1] = (hist[g.e - g.s + 1] || 0) + 1;
console.log('Gruppen-Groessen: ' + Object.entries(hist).map(([k, v]) => k + ':' + v).join(' '));
// u16-Betrachtung: liegen die Nullen an geraden/ungeraden Positionen?
let even = 0, odd = 0;
for (const h of hits) { if (h % 2) odd++; else even++; }
console.log('Positionen gerade=' + even + ' ungerade=' + odd);
