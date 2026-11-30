// sscode.js — Das Charset knacken: die geänderten u16 in der Line-Region
const fs = require('fs');
const ss0 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const ss1 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

// Die Line-Region: die Offsets 0x600-0xE00 (die Zeilen 1-6 der Tabelle)
console.log('=== Die geaenderten u16 (LE) in 0x260600-0x260E00 ===');
const changes = [];
for (let off = 0x600; off + 2 <= 0xE00; off += 2) {
  const v0 = ss0[WRAML + off] | (ss0[WRAML + off + 1] << 8);
  const v1 = ss1[WRAML + off] | (ss1[WRAML + off + 1] << 8);
  if (v0 !== v1) changes.push({ off, v0, v1 });
}
console.log('Die Veraenderungen: ' + changes.length);
for (const c of changes.slice(0, 80)) {
  console.log('  +0x' + c.off.toString(16) + ': 0x' + c.v0.toString(16).padStart(4, '0') + ' -> 0x' + c.v1.toString(16).padStart(4, '0'));
}
