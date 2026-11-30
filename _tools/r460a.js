// r460a.js — Buchtest-Disc pruefen: nur der gewollte Bereich darf anders sein
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const a = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin');
const b = fs.readFileSync('Buchtest/Dark Savior (Buchtest) (Track 1).bin');
console.log('Groessen: ' + a.length + ' / ' + b.length);
let diff = 0, first = -1, last = -1;
for (let p = 0; p < Math.min(a.length, b.length); p++) if (a[p] !== b[p]) { diff++; if (first < 0) first = p; last = p; }
console.log('Unterschiede: ' + diff + ' Bytes  (Track 0x' + first.toString(16) + '..0x' + last.toString(16) + ')');
// Datei-Bereich in PROGRAM.496 bestimmen
const F = makeFsm(b);
const f = F.lookup('D_SAVIOR/PROGRAM.496');
const startLba = f.extent + Math.floor(0x2ae90 / 2048);
const endLba = f.extent + Math.floor(0x308a0 / 2048);
console.log('PROGRAM.496 Block liegt auf LBA ' + startLba + '..' + endLba + '  (Track 0x' + (startLba * 2352).toString(16) + '..0x' + (endLba * 2352 + 2351).toString(16) + ')');
// CUE vergleichen
const c1 = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
const c2 = fs.readFileSync('Buchtest/Dark Savior (Buchtest).cue', 'utf8');
console.log('CUE-Zeilen D: ' + c1.split(/\r?\n/).length + ', B: ' + c2.split(/\r?\n/).length);
console.log('Track2-Hardlink lesbar: ' + (fs.statSync('Buchtest/Dark Savior (Buchtest) (Track 2).bin').size === 263440464));
