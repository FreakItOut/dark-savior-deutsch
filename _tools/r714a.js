// r714a.js — Fundstellen 0x25384E / 0x25350B einem Datei-Offset zuordnen und Umgebung zeigen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(F.readDir(e.extent), prefix + e.name + '/'); }
    else files.push({ name: prefix + e.name, extent: e.extent, size: e.size });
  }
})(F.readDir(20), '');
for (const trackOff of [0x25384e, 0x25350b, 0x2537a5]) {
  const lba = Math.floor(trackOff / 2352);
  const inSector = trackOff - lba * 2352 - 16;
  const f = files.find((x) => lba >= x.extent && lba < x.extent + Math.ceil(x.size / 2048));
  if (!f) { console.log('0x' + trackOff.toString(16) + ': keine Datei'); continue; }
  const fileOff = (lba - f.extent) * 2048 + inSector;
  console.log('0x' + trackOff.toString(16) + ' -> ' + f.name + ' Datei 0x' + fileOff.toString(16) + ' (RAM 0x' + (0x292000 + fileOff).toString(16) + '?)');
}
