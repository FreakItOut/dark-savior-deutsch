// r360a.js — welcher Build steckt im Fehler-RAM? Bank 507 vergleichen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const ram = fs.readFileSync('_work/fehler_ram.bin');
const BASE = 0x0f0000;
const bankRam = ram.slice(0x2b9000 - BASE, 0x2b9000 - BASE + 0x17000);
const discs = {
  'Deutsch_Patch': 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin',
  'Umlauttest': 'Umlauttest/Dark Savior (Umlauttest) (Track 1).bin',
  '_dist(09.11)': '_dist/de_track1.bin',
  'diag(12.11)': '_work/diag_track1.bin',
  'testfont(12.11)': '_work/testfont_track1.bin',
  'EU': 'Original_CD/Dark Savior (Europe) (Track 1).bin',
};
for (const [tag, p] of Object.entries(discs)) {
  if (!fs.existsSync(p)) { console.log(tag + ': fehlt'); continue; }
  let b;
  try { b = makeFsm(fs.readFileSync(p)).readFile('D_SAVIOR/PROGRAM.507'); } catch (e) { console.log(tag + ': ' + e.message); continue; }
  let same = 0, n = Math.min(b.length, bankRam.length);
  for (let i = 0; i < n; i++) if (b[i] === bankRam[i]) same++;
  console.log(tag + ': ' + same + '/' + n + ' Bytes gleich (' + (100 * same / n).toFixed(2) + '%)');
}
// Wo endet die Bank im RAM (letzte Uebereinstimmung mit DE)?
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const de507 = DE.readFile('D_SAVIOR/PROGRAM.507');
let lastSame = -1;
for (let i = 0; i < de507.length; i++) if (de507[i] === bankRam[i]) lastSame = i;
console.log('Letzte gleiche Stelle DE-Bank: 0x' + lastSame.toString(16) + ' / 0x' + de507.length.toString(16));
