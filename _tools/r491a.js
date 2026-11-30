// r491a.js — Sanitytest2: Menue-Eintrag "NEUE DATEN" -> "TESTDISC  " (gleiche Laenge)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');

const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const TABLE = 0x24d04;
const disc = makeFsm(fs.readFileSync(SRC));
const prog = Buffer.from(disc.readFile('D_SAVIOR/PROGRAM.506'));
// Tabelle parsen (Laenge = Bytes)
let p = TABLE;
let found = -1;
for (;;) {
  if (prog.readUInt16BE(p) === 0xffff) break;
  const L = prog.readUInt16BE(p);
  let s = '';
  for (let k = 0; k < L; k += 2) s += String.fromCharCode(prog[p + 2 + k + 1]);
  if (s === 'NEUE DATEN') { found = p; break; }
  p += 2 + L + 2;
}
if (found < 0) throw new Error('NEUE DATEN nicht gefunden');
const newText = 'TESTDISC  ';   // 10 Zeichen = gleiche Laenge
for (let k = 0; k < newText.length; k++) prog[found + 2 + k * 2 + 1] = newText.charCodeAt(k);
console.log('Eintrag @0x' + found.toString(16) + ' -> "' + newText + '"');

const f = disc.lookup('D_SAVIOR/PROGRAM.506');
const track = Buffer.from(fs.readFileSync(SRC));
for (let i = 0; i < prog.length; i++) {
  const lba = f.extent + Math.floor(i / 2048);
  track[lba * 2352 + 16 + (i % 2048)] = prog[i];
}
const OUT = 'Sanitytest2';
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);
fs.writeFileSync(path.join(OUT, 'Dark Savior (Sanitytest2) (Track 1).bin'), track);
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Sanitytest2) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Sanitytest2) (Track 2).bin');
fs.writeFileSync(path.join(OUT, 'Dark Savior (Sanitytest2).cue'), cue);
const t2 = path.join(OUT, 'Dark Savior (Sanitytest2) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(OUT, 'README.txt'),
  'SANITY-TESTDISC 2\r\n=================\r\n\r\n' +
  'Im Datei-/Speicherbildschirm heisst der Eintrag "NEUE DATEN" jetzt\r\n' +
  '"TESTDISC".\r\n\r\n' +
  'Wenn du das siehst, wird die Disc geladen. Steht dort weiterhin\r\n' +
  '"NEUE DATEN", benutzt der Emulator eine andere Disc.\r\n');
console.log('fertig');
