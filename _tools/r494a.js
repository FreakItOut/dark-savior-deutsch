// r494a.js — Testdisc 10: 0BOOT-Bereich 0x62000..0x65700 nullen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const dir = 'Buchtest10';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const disc = makeFsm(fs.readFileSync(SRC));
const f = disc.lookup('0BOOT.BIN');
const boot = Buffer.from(disc.readFile('0BOOT.BIN'));
const A = 0x62000, B = 0x65700;
for (let i = A; i < B; i++) boot[i] = 0;
const track = Buffer.from(fs.readFileSync(SRC));
for (let i = 0; i < boot.length; i++) {
  const lba = f.extent + Math.floor(i / 2048);
  track[lba * 2352 + 16 + (i % 2048)] = boot[i];
}
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest10) (Track 1).bin'), track);
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Buchtest10) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Buchtest10) (Track 2).bin');
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest10).cue'), cue);
const t2 = path.join(dir, 'Dark Savior (Buchtest10) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(dir, 'README.txt'),
  'TESTDISC 10 - 0BOOT.BIN, Bereich 0x62000..0x65700 (13,5 KB) genullt.\r\n' +
  'Das ist der Bereich, den der franzoesische Patch in 0BOOT ersetzt hat.\r\n');
console.log('genullt 0BOOT 0x' + A.toString(16) + '..0x' + B.toString(16));
