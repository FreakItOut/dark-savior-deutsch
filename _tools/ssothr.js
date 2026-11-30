// ssothr.js — Die OTHR-Interna: die 0BOOT-Bytes finden → die WRAM-Abbildung
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const boot = eu.readFile('0BOOT.BIN');
console.log('0BOOT: ' + boot.length + ' B');

// OTHR-Block
const OTHR_DATA = 0x248d1a, OTHR_SIZE = 0x73802c;
const othr = ss.slice(OTHR_DATA, OTHR_DATA + OTHR_SIZE);
console.log('OTHR: @0x' + OTHR_DATA.toString(16) + ' size=' + OTHR_SIZE + ' (0x' + OTHR_SIZE.toString(16) + ')');

// Die Probe 1: die 0BOOT-LBA-Tabelle @0x220f0 (16 Bytes)
const probes = [
  ['0BOOT@0x220f0 (die LBA-Tabelle)', boot.slice(0x220f0, 0x22100)],
  ['0BOOT@0x0 (der Kopf)', boot.slice(0, 32)],
  ['0BOOT@0x1000', boot.slice(0x1000, 0x1020)],
  ['0BOOT@0x40000', boot.slice(0x40000, 0x40020)],
  ['0BOOT@0x60000', boot.slice(0x60000, 0x60020)],
];
for (const [label, pat] of probes) {
  const idx = othr.indexOf(pat);
  console.log('Probe ' + label + ': ' + (idx >= 0 ? 'GEFUNDEN @OTHR+0x' + idx.toString(16) + ' → die 0BOOT-Basis = OTHR+0x' + (idx - parseInt(label.match(/0x([0-9a-f]+)/i)[1], 16)).toString(16) : 'nicht gefunden'));
}

// Die Probe 2: die Zero-Region-Karte in OTHR (die Layout-Rekonstruktion)
const WIN = 0x10000;
console.log('\nDie OTHR-Inhaltskarte (64-kB-Fenster):');
let inZero = false, zStart = 0;
for (let off = 0; off + WIN <= othr.length; off += WIN) {
  let zeros = 0;
  for (let k = off; k < off + WIN; k++) if (othr[k] === 0) zeros++;
  const isZero = zeros === WIN;
  if (isZero && !inZero) { zStart = off; inZero = true; }
  else if (!isZero && inZero) {
    console.log('  ZERO @OTHR+0x' + zStart.toString(16) + '..0x' + off.toString(16) + ' (' + ((off - zStart) / 1024) + ' kB)');
    inZero = false;
  }
}
if (inZero) console.log('  ZERO @OTHR+0x' + zStart.toString(16) + '..ENDE');

// Die Probe 3: die 0FONT-Signatur im OTHR-Kontext
const SIG = Buffer.from([0x44, 0x56, 0x68, 0x7a, 0x8c, 0x9e, 0xb0, 0xc2]);
let sigOff = -1;
while ((sigOff = othr.indexOf(SIG, sigOff + 1)) >= 0) {
  console.log('\n0FONT-Signatur @OTHR+0x' + sigOff.toString(16) + ' (File-0x' + (OTHR_DATA + sigOff).toString(16) + ')');
  // Der Kontext
  for (let o = sigOff - 0x20; o < sigOff + 0x60; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16; k++) {
      const v = othr[k];
      h += v.toString(16).padStart(2, '0') + ' ';
      a += (v >= 32 && v < 127) ? String.fromCharCode(v) : '.';
    }
    console.log('  ' + o.toString(16).padStart(6) + ': ' + h + ' ' + a);
  }
}
