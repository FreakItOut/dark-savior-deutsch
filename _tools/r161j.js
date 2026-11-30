// r161j.js — EU vs FR: gleiche Nachricht in 514/515/507 nebeneinander
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
function cmp(nm, from, n) {
  const a = EU.readFile('D_SAVIOR/PROGRAM.' + nm);
  const b = FR.readFile('D_SAVIOR/PROGRAM.' + nm);
  console.log('=========== PROGRAM.' + nm + ' 0x' + from.toString(16) + ' (+0x' + n.toString(16) + ') ===========');
  for (let o = from; o < from + n; o += 16) {
    let ha = '', hb = '', da = '', db = '';
    for (let k = o; k < Math.min(o + 16, from + n); k++) {
      const x = a[k], y = b[k];
      ha += x.toString(16).padStart(2, '0') + ' ';
      hb += y.toString(16).padStart(2, '0') + ' ';
      da += (x >= 32 && x < 127) ? String.fromCharCode(x) : '.';
      db += (y >= 32 && y < 127) ? String.fromCharCode(y) : '.';
      if (x === y) { ha = ha.slice(0, -3) + '*' + ha.slice(-2); hb = hb.slice(0, -3) + '*' + hb.slice(-2); }
    }
    console.log('0x' + o.toString(16).padStart(5, '0') + ' EU ' + ha.padEnd(48) + '|' + da);
    console.log('         FR ' + hb.padEnd(48) + '|' + db);
  }
}
cmp('514', 0xAC, 0x60);
cmp('514', 0x1A0, 0x60);
cmp('515', 0x7C, 0x60);
cmp('507', 0x1FC4, 0x60);
// Laengen-Tabellen vergleichen
for (const nm of ['514', '515']) {
  const a = EU.readFile('D_SAVIOR/PROGRAM.' + nm);
  const b = FR.readFile('D_SAVIOR/PROGRAM.' + nm);
  console.log('=== PROGRAM.' + nm + ' Laengen-Tabelle EU vs FR (0x0C-0x70) ===');
  console.log('  EU: ' + Array.from({ length: 24 }, (_, i) => a.readUInt16BE(0x0C + i * 4).toString(16) + ':' + a.readUInt16BE(0x0E + i * 4).toString(16)).join(' '));
  console.log('  FR: ' + Array.from({ length: 24 }, (_, i) => b.readUInt16BE(0x0C + i * 4).toString(16) + ':' + b.readUInt16BE(0x0E + i * 4).toString(16)).join(' '));
}
