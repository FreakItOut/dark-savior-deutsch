// r497a.js — Testdisc 11: PROGRAM.004 Datenbereich 0x16300..0x25500 nullen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const dir = 'Buchtest11';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const disc = makeFsm(fs.readFileSync(SRC));
const f = disc.lookup('D_SAVIOR/PROGRAM.004');
const p4 = Buffer.from(disc.readFile('D_SAVIOR/PROGRAM.004'));
const A = 0x16300, B = 0x25500;
for (let i = A; i < B; i++) p4[i] = 0;
const track = Buffer.from(fs.readFileSync(SRC));
for (let i = 0; i < p4.length; i++) {
  const lba = f.extent + Math.floor(i / 2048);
  track[lba * 2352 + 16 + (i % 2048)] = p4[i];
}
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest11) (Track 1).bin'), track);
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Buchtest11) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Buchtest11) (Track 2).bin');
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest11).cue'), cue);
const t2 = path.join(dir, 'Dark Savior (Buchtest11) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(dir, 'README.txt'),
  'TESTDISC 11 - PROGRAM.004 Datenbereich 0x16300..0x25500 (60 KB) genullt.\r\n' +
  'Fonts (0x15774/0x15C3A), Breitentabellen und Huffman-Baeume bleiben intakt.\r\n' +
  'Wenn das Buch jetzt anders ist, liegt die Item-Datenbank hier.\r\n');
console.log('genullt 0x' + A.toString(16) + '..0x' + B.toString(16));
