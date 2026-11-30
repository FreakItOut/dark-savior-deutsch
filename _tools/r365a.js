// r365a.js — Baumtabelle im ss5-RAM numerisch vergleichen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const sw = fs.readFileSync('_work/ss5_othr_swapped.bin');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin')).readFile('D_SAVIOR/PROGRAM.004');
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin')).readFile('D_SAVIOR/PROGRAM.004');
const base = 0x1a2000;
console.log('RAM Baumtabelle (erste 12):');
const vals = [];
for (let c = 0; c < 132; c++) vals.push(sw.readUInt16BE(base + 0x255dc + c * 2));
console.log('  ss5: ' + vals.slice(0, 12).map((x) => x.toString(16)).join(' '));
const euV = [], deV = [];
for (let c = 0; c < 132; c++) { euV.push(EU.readUInt16BE(0x255dc + c * 2)); deV.push(DE.readUInt16BE(0x255dc + c * 2)); }
console.log('  EU : ' + euV.slice(0, 12).map((x) => x.toString(16)).join(' '));
console.log('  DE : ' + deV.slice(0, 12).map((x) => x.toString(16)).join(' '));
let sEu = 0, sDe = 0;
for (let c = 0; c < 132; c++) { if (vals[c] === euV[c]) sEu++; if (vals[c] === deV[c]) sDe++; }
console.log('gleich EU: ' + sEu + '/132   gleich DE: ' + sDe + '/132');
// Terminator
console.log('Terminator im RAM: 0x' + sw.readUInt16BE(base + 0x256e4).toString(16));
// Bank 507 im RAM? (Basis 0x2B9000 - 0xF0000 = 0x1C9000)
const bank = sw.slice(0x1c9000, 0x1c9000 + 0x17000);
for (const [tag, p] of [['EU', 'Original_CD/Dark Savior (Europe) (Track 1).bin'], ['DE', 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'], ['Umlauttest', 'Umlauttest/Dark Savior (Umlauttest) (Track 1).bin'], ['diag', '_work/diag_track1.bin']]) {
  if (!fs.existsSync(p)) continue;
  const b = makeFsm(fs.readFileSync(p)).readFile('D_SAVIOR/PROGRAM.507');
  let same = 0;
  for (let i = 0; i < Math.min(b.length, bank.length); i++) if (b[i] === bank[i]) same++;
  console.log('Bank 507 im ss5-RAM vs ' + tag + ': ' + (100 * same / bank.length).toFixed(2) + '%');
}
