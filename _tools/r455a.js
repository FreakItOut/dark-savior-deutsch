// r455a.js — Vollstaendiger Sektorscan der Kandidaten im State (CD-Cache)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_007.yss');
const cands = [];
for (let n = 490; n <= 506; n++) cands.push('PROGRAM.' + n);
cands.push('PROGRAM.514', 'PROGRAM.515', 'PROGRAM.507', 'PROGRAM.508', 'PROGRAM.509', 'PROGRAM.517', 'PROGRAM.004');
for (const n of cands) {
  let d;
  try { d = F.readFile('D_SAVIOR/' + n); } catch (e) { continue; }
  const hits = [];
  for (let o = 0; o + 2048 <= d.length; o += 2048) {
    const i = ss.indexOf(d.slice(o, o + 2048));
    if (i >= 0) hits.push([o, i]);
  }
  if (hits.length) console.log(n + ': ' + hits.length + ' Sektoren  (erste: Datei 0x' + hits[0][0].toString(16) + ' -> State 0x' + hits[0][1].toString(16) + ')');
}
