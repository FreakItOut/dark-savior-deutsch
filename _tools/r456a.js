// r456a.js — 496-Sektoren in beiden Buch-States (welche Chunks?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
for (const [tag, file] of [['buch1', 'MK-81304_006.yss'], ['buch2', 'MK-81304_007.yss']]) {
  const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/' + file);
  const hits = [];
  for (let o = 0; o + 2048 <= d.length; o += 2048) {
    const i = ss.indexOf(d.slice(o, o + 2048));
    if (i >= 0) hits.push([o, i]);
  }
  console.log(tag + ': ' + hits.length + ' Sektoren');
  for (const [o, i] of hits) console.log('   Datei 0x' + o.toString(16) + ' -> State 0x' + i.toString(16));
}
