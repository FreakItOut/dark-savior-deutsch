// r452a.js — Wie weit reicht der PROGRAM.496-Block im State?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_007.yss');
const fileOff = 0x21800, stateOff = 0x182242;
console.log('Vergleich ab Datei 0x' + fileOff.toString(16) + ' / State 0x' + stateOff.toString(16));
for (let k = 0; k < 40; k++) {
  const a = fileOff + k * 2048, b = stateOff + k * 2048;
  let same = 0;
  for (let i = 0; i < 2048; i++) if (d[a + i] === ss[b + i]) same++;
  console.log('  +0x' + (k * 2048).toString(16) + ': ' + same + '/2048');
  if (same < 100) break;
}
// Was ist davor/danach im State? (Sektoren anderer Dateien?)
console.log('\nUmgebung im State (Hexdump):');
for (let p = stateOff - 32; p < stateOff + 64; p += 16) {
  let h = '', s = '';
  for (let k = 0; k < 16; k++) { const v = ss[p + k]; h += v.toString(16).padStart(2, '0') + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
  console.log('  0x' + p.toString(16) + '  ' + h + ' ' + s);
}
