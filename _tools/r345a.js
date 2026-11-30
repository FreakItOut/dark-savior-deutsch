// r345a.js — neuen Fehler-Save-State (fehler.yss) auswerten
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/fehler.yss');
console.log('Groesse: ' + ss.length);
// Header ansehen
console.log('Header: ' + ss.slice(0, 64).toString('latin1').replace(/[^\x20-\x7e]/g, '.'));
// OTHR-Block wie bei MK-81304_005 (gleiche Dateigroesse)
const start = 0x248d1a, size = 0x26282c;
const ram = Buffer.from(ss.slice(start, start + size));
for (let i = 0; i + 1 < ram.length; i += 2) { const t = ram[i]; ram[i] = ram[i + 1]; ram[i + 1] = t; }
fs.writeFileSync('_work/fehler_ram.bin', ram);
console.log('RAM extrahiert: 0x' + ram.length.toString(16) + ' B (Basis 0x200000)');

// Bank bei 0x2B9000 suchen: enthaelt sie PROGRAM.004?
const { makeFsm } = require('./iso_fs.js');
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const P4 = DE.readFile('D_SAVIOR/PROGRAM.004');
function find(needle, tag) {
  const i = ram.indexOf(needle);
  console.log(tag + ': ' + (i >= 0 ? 'RAM 0x' + (0x200000 + i).toString(16) : 'nicht gefunden'));
  return i;
}
find(P4.slice(0x256e4, 0x256e4 + 32), 'Programm.004 Terminator-Region');
find(P4.slice(0x255dc, 0x255dc + 32), 'Baumtabelle');
find(P4.slice(0x15774 + 58 * 12, 0x15774 + 58 * 12 + 16), '8x12 Umlaut-Glyph 0x5B');
find(P4.slice(0x15c3a + 58 * 15, 0x15c3a + 58 * 15 + 16), '8x15 Umlaut-Glyph 0x5B');
// Wo liegen die Baeume im RAM?
const table = ram.indexOf(P4.slice(0x255dc, 0x255dc + 32));
if (table >= 0) {
  const base = table - 0x255dc;
  console.log('Bankbasis im RAM: 0x' + (0x200000 + base).toString(16));
  // Baumtabelle RAM vs Disc vergleichen
  let diff = 0;
  for (let i = 0; i < 264; i++) if (ram[table + i] !== P4[0x255dc + i]) diff++;
  console.log('Baumtabelle RAM vs Disc: ' + diff + ' Bytes unterschiedlich');
  // Baeume selbst
  let td = 0;
  const treeStart = base + 0x256e6;
  for (let i = 0; i < 2000; i++) if (ram[treeStart + i] !== P4[0x256e6 + i]) td++;
  console.log('Baumdaten (2000 B) RAM vs Disc: ' + td + ' Bytes unterschiedlich');
  // Fonts im RAM gepatcht?
  const f12 = base + 0x15774 + 58 * 12;
  console.log('8x12 Umlaut-Glyph im RAM: ' + [...ram.slice(f12, f12 + 8)].map((x) => x.toString(16)).join(' '));
}
