// lbadecode.js — Die LBA-Tabelle @0x220f0 im 0BOOT dekodieren: die RAM-Ziele!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const boot = eu.readFile('0BOOT.BIN');

// Die Datei-Liste: die LBAs + die Größen
const dsEntry = eu.readDir(20).find(e => e.name.toUpperCase() === 'D_SAVIOR');
const files = eu.readDir(dsEntry.extent);
const known = new Map();
for (const f of files) {
  const m = f.name.match(/^PROGRAM\.(\d+)/);
  if (m) known.set(parseInt(m[1]), { lba: f.extent, size: f.size });
}
console.log('Die bekannten Dateien (die Nachbarn der 500er):');
for (const idx of [505, 506, 507, 508, 509, 510, 511, 512, 513, 514, 515]) {
  const k = known.get(idx);
  if (k) console.log('  ' + idx + ': LBA=' + k.lba + ' (0x' + k.lba.toString(16) + ') size=' + k.size + ' (0x' + k.size.toString(16) + ')');
}

// Die Tabelle @0x220f0: als u32-BE-Liste dumpen
console.log('\n=== Die Tabelle @0x220f0 (die u32-BE-Werte): ===');
for (let o = 0x220f0; o < 0x22200; o += 16) {
  let h = '';
  for (let k = o; k < o + 16; k += 4) {
    const v = (boot[k] << 24) | (boot[k + 1] << 16) | (boot[k + 2] << 8) | boot[k + 3];
    h += v.toString(16).padStart(8, '0') + ' ';
  }
  console.log('  0x' + o.toString(16) + ': ' + h);
}

// Die Korrelation: suche die u32-Werte = die bekannten LBAs/Größen in der Region 0x22000-0x23000
console.log('\n=== Die LBA/Größen-Korrelation @0x22000-0x23000: ===');
for (const [idx, k] of known) {
  if (idx < 490 || idx > 520) continue;
  for (let o = 0x22000; o < 0x23000; o += 4) {
    const v = (boot[o] << 24) | (boot[o + 1] << 16) | (boot[o + 2] << 8) | boot[o + 3];
    if (v === k.lba) console.log('  LBA ' + idx + ' (' + k.lba + ') @0x' + o.toString(16));
    if (v === k.size) console.log('  SIZE ' + idx + ' (' + k.size + ') @0x' + o.toString(16));
  }
}
