// ssmods.js — Die Modul-Jagd: die 499/0BOOT-Code-Signaturen im Save-State-RAM finden
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

// OTHR = die WRAMs
const OTHR_DATA = 0x248d1a, OTHR_SIZE = 0x73802c;
const othr = ss.slice(OTHR_DATA, OTHR_DATA + OTHR_SIZE);

// Die Probe-Bytes aus den ISO-Dateien
const b499 = eu.readFile('D_SAVIOR/PROGRAM.499');
const boot = eu.readFile('0BOOT.BIN');
const probes = [
  ['499@0x2098 (die Engine-Übergangs-Sequenz)', b499.slice(0x2098, 0x20b8)],
  ['499@0x2098 kurz', b499.slice(0x2098, 0x20a8)],
  ['0BOOT@0x7130 (die CPK-API)', boot.slice(0x7130, 0x7150)],
  ['0BOOT@0x220f0 (die LBA-Tabelle)', boot.slice(0x220f0, 0x22110)],
  ['499@0x0 (der Kopf)', b499.slice(0, 32)],
];
function findAll(buf, pat, max) {
  const hits = [];
  for (let i = 0; i + pat.length <= buf.length && hits.length < max; i++) {
    let ok = true;
    for (let k = 0; k < pat.length; k++) if (buf[i + k] !== pat[k]) { ok = false; break; }
    if (ok) hits.push(i);
  }
  return hits;
}
console.log('=== Die Code-Signatur-Suche im OTHR (die WRAMs): ===');
for (const [label, pat] of probes) {
  const hits = findAll(othr, pat, 5);
  console.log('  ' + label + ' (' + pat.length + ' B): ' + (hits.length ? hits.map(h => 'OTHR+0x' + h.toString(16)).join(', ') : '0 Treffer'));
}
// Auch der ganze State (falls die Module = woanders!)
console.log('\n=== Die Code-Signatur-Suche im ganzen State: ===');
for (const [label, pat] of probes.slice(0, 4)) {
  const hits = findAll(ss, pat, 5);
  console.log('  ' + label + ': ' + (hits.length ? hits.map(h => '0x' + h.toString(16) + '=' + (h >= OTHR_DATA && h < OTHR_DATA + OTHR_SIZE ? 'OTHR+0x' + (h - OTHR_DATA).toString(16) : '?')).join(', ') : '0 Treffer'));
}

// Der OTHR-Anfang (die WRAM-H-Basis: die Saturn-Vektoren?)
console.log('\n=== OTHR+0x0 (die WRAM-H-Basis): ===');
for (let o = 0; o < 0x80; o += 16) {
  let h = '', a = '';
  for (let k = o; k < o + 16; k++) {
    h += othr[k].toString(16).padStart(2, '0') + ' ';
    a += (othr[k] >= 32 && othr[k] < 127) ? String.fromCharCode(othr[k]) : '.';
  }
  console.log('  ' + o.toString(16).padStart(4) + ': ' + h + ' ' + a);
}

// Die OTHR-Belegungskarte (die 4-kB-Fenster, grob)
console.log('\n=== Die OTHR-Belegung (die 8-kB-Fenster, N=Null%): ===');
const WIN = 8192;
let line = '';
for (let off = 0; off + WIN <= 0x220000; off += WIN) {
  let zeros = 0;
  for (let k = off; k < off + WIN; k++) if (othr[k] === 0) zeros++;
  const zp = Math.round(zeros / WIN * 10);
  line += zp === 10 ? '.' : zp.toString(16);
}
console.log('  (0=0% Nullen . =100% Nullen, 1 Zeichen = 8 kB)');
console.log('  ' + line);
