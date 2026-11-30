// r492a.js — Testdisc 8: 006, 490-494, 510-512 nullen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const dir = 'Buchtest8';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const disc = makeFsm(fs.readFileSync(SRC));
const track = Buffer.from(fs.readFileSync(SRC));
const names = ['006', '490', '491', '492', '493', '494', '510', '511', '512'].map((n) => 'D_SAVIOR/PROGRAM.' + n);
for (const name of names) {
  const f = disc.lookup(name);
  const d = disc.readFile(name);
  for (let i = 0; i < d.length; i++) {
    const lba = f.extent + Math.floor(i / 2048);
    track[lba * 2352 + 16 + (i % 2048)] = 0;
  }
  console.log('genullt: ' + name + ' (' + d.length + ' B)');
}
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest8) (Track 1).bin'), track);
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Buchtest8) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Buchtest8) (Track 2).bin');
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest8).cue'), cue);
const t2 = path.join(dir, 'Dark Savior (Buchtest8) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(dir, 'README.txt'),
  'TESTDISC 8 - PROGRAM.006, 490-494, 510-512 komplett genullt.\r\n\r\n' +
  'Buch pruefen: Texte/Icons veraendert?\r\n');
console.log('fertig');
