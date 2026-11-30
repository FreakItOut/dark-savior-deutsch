// r650a.js — Testdisc 18: 8x12-Schrift nullen (PROGRAM.004 0x15774..0x15BDC)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const dir = 'Buchtest18';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const disc = makeFsm(fs.readFileSync(SRC));
const f = disc.lookup('D_SAVIOR/PROGRAM.004');
const p = Buffer.from(disc.readFile('D_SAVIOR/PROGRAM.004'));
const A = 0x15774, B = 0x15bdc;
for (let i = A; i < B; i++) p[i] = 0;
const track = Buffer.from(fs.readFileSync(SRC));
for (let i = 0; i < p.length; i++) {
  const lba = f.extent + Math.floor(i / 2048);
  track[lba * 2352 + 16 + (i % 2048)] = p[i];
}
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest18) (Track 1).bin'), track);
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Buchtest18) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Buchtest18) (Track 2).bin');
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest18).cue'), cue);
const t2 = path.join(dir, 'Dark Savior (Buchtest18) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(dir, 'README.txt'),
  'TESTDISC 18 - 8x12-Schrift (PROGRAM.004 0x15774..0x15BDC, 94 Glyphen) genullt.\r\n\r\n' +
  'Pruefen: Speichermenue-Texte und Buch-DATA-Seite.\r\n' +
  'Wenn dort Buchstaben fehlen, ist DAS die Buch-/Menueschrift.\r\n');
console.log('genullt 0x' + A.toString(16) + '..0x' + B.toString(16) + ' (' + (B - A) + ' B)');
