// ipbin.js – Liest die System-Höheader (IP.BIN) des Tracks 1 und zeigt Load-Adressen etc.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const PAY = 2352, DATAOFF = 16;
function sector(lba) { return deBin.slice(lba * PAY, (lba + 1) * PAY); }
const hdr = sector(0).slice(0, 176);
console.log('IP.BIN Header (LBA 0, 176 Bytes):');
for (let i = 0; i < 0xb0; i += 16) {
  const line = hdr.slice(i, i + 16);
  console.log(`  ${i.toString(16).padStart(3, '0')}  ${[...line].map(b => b.toString(16).padStart(2, '0')).join(' ')}  ${[...line].map(b => (b >= 32 && b < 127) ? String.fromCharCode(b) : '.').join('')}`);
}
// Saturn-Spec: Offset 0x40: Dateiname "0BOOT  ", 0x60: ext "BIN  ", size 0x?? — Details:
// [0x00..0x10] "SEGA SEGASATURN" [0x10..] "SEGA ENTERPRISES"...
// Hardware: AABB00... IP-org 0x6008000? Google spec:
console.log('\nMögliches 0BOOT-Load-Info (Saturn Catalog/Spec-Feld):');
console.log('  Filename (0x40):', hdr.slice(0x40, 0x50).toString('latin1'));
console.log('  Ext     (0x50):', hdr.slice(0x50, 0x58).toString('latin1'));
console.log('  Größe   (0x68..0x70):', hdr.slice(0x68, 0x74).toString('latin1'));
