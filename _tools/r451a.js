// r451a.js — Feinscan: welche 2048-B-Sektoren von PROGRAM.496 stecken im State?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_007.yss');
const hits = [];
for (let o = 0; o + 2048 <= d.length; o += 2048) {
  const i = ss.indexOf(d.slice(o, o + 2048));
  if (i >= 0) hits.push([o, i]);
}
console.log('Sektoren gefunden: ' + hits.length + ' von ' + Math.ceil(d.length / 2048));
for (const [o, i] of hits.slice(0, 20)) console.log('  Datei 0x' + o.toString(16) + ' -> State 0x' + i.toString(16));
