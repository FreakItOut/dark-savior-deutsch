// r459a.js — Testdisc: 23-KB-Block in PROGRAM.496 nullen (Buchtext-Block?)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');

const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const OUTDIR = 'Buchtest';
if (!fs.existsSync(OUTDIR)) fs.mkdirSync(OUTDIR);
const OUT = path.join(OUTDIR, 'Dark Savior (Buchtest) (Track 1).bin');

const disc = makeFsm(fs.readFileSync(SRC));
const f = disc.lookup('D_SAVIOR/PROGRAM.496');
const prog = Buffer.from(disc.readFile('D_SAVIOR/PROGRAM.496'));
const A = 0x2ae90, B = 0x308a0;
for (let i = A; i < B; i++) prog[i] = 0;
console.log('Genullt: 0x' + A.toString(16) + '..0x' + B.toString(16) + ' (' + (B - A) + ' B)');

// zurueckschreiben
const track = Buffer.from(fs.readFileSync(SRC));
for (let i = 0; i < prog.length; i++) {
  const lba = f.extent + Math.floor(i / 2048);
  track[lba * 2352 + 16 + (i % 2048)] = prog[i];
}
fs.writeFileSync(OUT, track);
console.log('geschrieben: ' + OUT + '  (' + track.length + ' B)');

// CUE
const cue = 'FILE "Dark Savior (Buchtest) (Track 1).bin" BINARY\r\n  TRACK 01 MODE1/2352\r\n    INDEX 01 00:00:00\r\n' +
  'FILE "../Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin" BINARY\r\n  TRACK 02 AUDIO\r\n    INDEX 00 00:00:00\r\n    INDEX 01 00:02:00\r\n';
fs.writeFileSync(path.join(OUTDIR, 'Dark Savior (Buchtest).cue'), cue);
console.log('CUE geschrieben.');

fs.writeFileSync(path.join(OUTDIR, 'README.txt'),
  'BUCH-TESTDISC\r\n=============\r\n\r\n' +
  'In PROGRAM.496 wurde der Datenblock 0x2AE90..0x308A0 (23 KB) mit Nullen\r\n' +
  'ueberschrieben. Alles andere ist die normale deutsche Fassung.\r\n\r\n' +
  'Zweck: pruefen, ob die Texte der DATA-Seite aus diesem Block kommen.\r\n\r\n' +
  'Erwartung:\r\n' +
  '- Buchseite zeigt keine/kaum Item-Texte  -> Block ist die Textquelle\r\n' +
  '- Buchseite unveraendert                  -> Text kommt woanders her\r\n\r\n' +
  'Bitte NICHT den alten Emulator-State laden (der haelt alte Daten),\r\n' +
  'sondern frisch booten und den Memory-Card-Spielstand laden.\r\n');
console.log('README geschrieben.');
