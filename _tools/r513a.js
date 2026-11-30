// r513a.js — Testdisc 15: PROGRAM.506 0x20000..0x24D00 nullen (Schrift fuer Menue+Buch?)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const dir = 'Buchtest15';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const disc = makeFsm(fs.readFileSync(SRC));
const f = disc.lookup('D_SAVIOR/PROGRAM.506');
const p = Buffer.from(disc.readFile('D_SAVIOR/PROGRAM.506'));
const A = 0x20000, B = 0x24d00;
for (let i = A; i < B; i++) p[i] = 0;
const track = Buffer.from(fs.readFileSync(SRC));
for (let i = 0; i < p.length; i++) {
  const lba = f.extent + Math.floor(i / 2048);
  track[lba * 2352 + 16 + (i % 2048)] = p[i];
}
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest15) (Track 1).bin'), track);
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Buchtest15) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Buchtest15) (Track 2).bin');
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest15).cue'), cue);
const t2 = path.join(dir, 'Dark Savior (Buchtest15) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(dir, 'README.txt'),
  'TESTDISC 15 - PROGRAM.506 0x20000..0x24D00 (19,5 KB) genullt.\r\n' +
  'Die Menue-Tabelle (0x24D04+) bleibt intakt. Kandidat: Schrift fuer Menue und Buch.\r\n');
console.log('genullt PROGRAM.506 0x' + A.toString(16) + '..0x' + B.toString(16));
