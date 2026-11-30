// r376a.js — Was steht im RAM an 0x26160..0x26246? Mit alten Builds vergleichen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const ram = fs.readFileSync('_work/fehler_ram.bin');
const base = 0x292000 - 0x0f0000;
function p4(p) {
  try { return makeFsm(fs.readFileSync(p)).readFile('D_SAVIOR/PROGRAM.004'); } catch (e) { return null; }
}
const builds = {
  'DE(aktuell)': p4('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'),
  'Umlauttest': p4('Umlauttest/Dark Savior (Umlauttest) (Track 1).bin'),
  'diag': p4('_work/diag_track1.bin'),
  'testfont': p4('_work/testfont_track1.bin'),
  '_dist': p4('_dist/de_track1.bin'),
  'EU': p4('Original_CD/Dark Savior (Europe) (Track 1).bin'),
  'FR': fs.readFileSync('_work/fr_PROGRAM004.bin'),
};
const from = 0x26160, to = 0x26246;
console.log('RAM 0x' + from.toString(16) + '..0x' + to.toString(16) + ':');
for (let p = from; p < to; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = ram[base + p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
}
for (const [tag, b] of Object.entries(builds)) {
  if (!b) { console.log(tag + ': fehlt'); continue; }
  let same = 0;
  for (let p = from; p < to; p++) if (ram[base + p] === b[p]) same++;
  console.log(tag.padEnd(14) + ' gleich: ' + same + '/' + (to - from));
}
