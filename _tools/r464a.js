// r464a.js — Testdisc 2: Block in PROGRAM.505 nullen (0x8300..0x8CB0)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');

const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const OUTDIR = 'Buchtest2';
const FILE = 'D_SAVIOR/PROGRAM.505';
const A = 0x8300, B = 0x8cb0;

if (!fs.existsSync(OUTDIR)) fs.mkdirSync(OUTDIR);
const disc = makeFsm(fs.readFileSync(SRC));
const f = disc.lookup(FILE);
const prog = Buffer.from(disc.readFile(FILE));
for (let i = A; i < B; i++) prog[i] = 0;
const track = Buffer.from(fs.readFileSync(SRC));
for (let i = 0; i < prog.length; i++) {
  const lba = f.extent + Math.floor(i / 2048);
  track[lba * 2352 + 16 + (i % 2048)] = prog[i];
}
const OUT = path.join(OUTDIR, 'Dark Savior (Buchtest2) (Track 1).bin');
fs.writeFileSync(OUT, track);
console.log('Genullt ' + FILE + ' 0x' + A.toString(16) + '..0x' + B.toString(16) + ' -> ' + OUT);

// CUE aus der Vorlage
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Buchtest2) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Buchtest2) (Track 2).bin');
fs.writeFileSync(path.join(OUTDIR, 'Dark Savior (Buchtest2).cue'), cue);
const t2 = path.join(OUTDIR, 'Dark Savior (Buchtest2) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(OUTDIR, 'README.txt'),
  'BUCH-TESTDISC 2\r\n===============\r\n\r\n' +
  'In PROGRAM.505 wurde der Bereich 0x8300..0x8CB0 (2,4 KB) genullt -\r\n' +
  'genau der Block, den der franzoesische Patch uebersetzt hat.\r\n\r\n' +
  'Bitte frisch booten, Memory-Card-Spielstand laden, Buch -> DATA-Seite.\r\n\r\n' +
  'Texte weg/kaputt -> das ist die Textquelle.\r\n');
console.log('CUE + Track2 + README geschrieben.');
