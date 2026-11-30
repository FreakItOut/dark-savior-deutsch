// r514a.js — Testdisc 16: 0BOOT 0x40000..0x5E000 nullen (Schrift fuer Menue/Buch?)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const dir = 'Buchtest16';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const disc = makeFsm(fs.readFileSync(SRC));
const f = disc.lookup('0BOOT.BIN');
const boot = Buffer.from(disc.readFile('0BOOT.BIN'));
const A = 0x40000, B = 0x5e000;
for (let i = A; i < B; i++) boot[i] = 0;
const track = Buffer.from(fs.readFileSync(SRC));
for (let i = 0; i < boot.length; i++) {
  const lba = f.extent + Math.floor(i / 2048);
  track[lba * 2352 + 16 + (i % 2048)] = boot[i];
}
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest16) (Track 1).bin'), track);
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Buchtest16) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Buchtest16) (Track 2).bin');
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest16).cue'), cue);
const t2 = path.join(dir, 'Dark Savior (Buchtest16) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(dir, 'README.txt'),
  'TESTDISC 16 - 0BOOT.BIN 0x40000..0x5E000 (120 KB) genullt.\r\n' +
  'Kandidat: gemeinsame Schrift von Speichermenue und Buch.\r\n');
console.log('genullt 0BOOT 0x' + A.toString(16) + '..0x' + B.toString(16));
