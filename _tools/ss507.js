// ss507.js — DIE DIALEKT-DATEI: die 507 @WRAM-L 0x002B0000 im Save-State!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const eu507 = eu.readFile('D_SAVIOR/PROGRAM.507');
const fr507 = fs.readFileSync(path.join(ROOT, '_work', 'files_fr', 'D_SAVIOR__PROGRAM.507'));

// Die WRAM-L-Basis im Save-State: OTHR(0x248d1a) + 0x110000
const WRAML = 0x248d1a + 0x110000;
const BASE = WRAML + 0xB0000; // Saturn 0x002B0000

console.log('=== Die 507 im RAM (WRAM-L 0x002B0000 = File 0x' + BASE.toString(16) + ') ===');
function dump(off, n, label) {
  console.log('\n' + label + ':');
  for (let o = off; o < off + n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16; k++) {
      const b = ss[k];
      h += b.toString(16).padStart(2, '0') + ' ';
      a += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.';
    }
    console.log('  +' + (o - BASE).toString(16).padStart(6) + ': ' + h + ' ' + a);
  }
}
dump(BASE, 0x100, 'Der RAM-507-Kopf (die ersten 256 B)');

// Der Vergleich: der EU-507-Datei-Kopf vs der FR-507-Kopf vs der RAM
console.log('\n=== Die Datei-Köpfe zum Vergleich: ===');
function head(buf, label) {
  let h = '', a = '';
  for (let k = 0; k < 48; k++) {
    h += buf[k].toString(16).padStart(2, '0') + ' ';
    a += (buf[k] >= 32 && buf[k] < 127) ? String.fromCharCode(buf[k]) : '.';
  }
  console.log(label + ':\n  HEX: ' + h + '\n  ASC: ' + a);
}
head(eu507, 'EU 507 (die Datei)');
head(fr507, 'FR 507 (die Datei)');

// Die Pointer-Tabelle aus dem RAM lesen (die u32-BE @0x04-0x40)
console.log('\n=== Die Pointer-Tabelle im RAM-507: ===');
const ptrs = [];
for (let o = 0; o < 0x100; o += 4) {
  const v = (ss[BASE + o] << 24) | (ss[BASE + o + 1] << 16) | (ss[BASE + o + 2] << 8) | ss[BASE + o + 3];
  if (v >= 0x002B0000 && v < 0x002C0000) {
    ptrs.push({ off: o, ptr: v });
    console.log('  @+0x' + o.toString(16) + ': 0x' + v.toString(16) + ' (die Datei+0x' + (v - 0x2B0000).toString(16) + ')');
  }
}

// Die Entropie des RAM-507 (die ersten 94 KB)
const h2 = new Array(256).fill(0);
for (let k = 0; k < 94208; k++) h2[ss[BASE + k]]++;
let e = 0;
for (const c of h2) if (c) { const p = c / 94208; e -= p * Math.log2(p); }
console.log('\nDie RAM-507-Entropie: H=' + e.toFixed(2) + ' (die EU-Datei = 7.90, die FR-Datei = 6.36)');
