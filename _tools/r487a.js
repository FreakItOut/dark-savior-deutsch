// r487a.js — Testdisc 7: PROGRAM.514+515 nullen (Buch-Grafik/Font?)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const dir = 'Buchtest7';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const disc = makeFsm(fs.readFileSync(SRC));
const track = Buffer.from(fs.readFileSync(SRC));
for (const name of ['D_SAVIOR/PROGRAM.514', 'D_SAVIOR/PROGRAM.515']) {
  const f = disc.lookup(name);
  const d = disc.readFile(name);
  for (let i = 0; i < d.length; i++) {
    const lba = f.extent + Math.floor(i / 2048);
    track[lba * 2352 + 16 + (i % 2048)] = 0;
  }
  console.log('genullt: ' + name + ' (' + d.length + ' B)');
}
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest7) (Track 1).bin'), track);
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Buchtest7) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Buchtest7) (Track 2).bin');
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest7).cue'), cue);
const t2 = path.join(dir, 'Dark Savior (Buchtest7) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(dir, 'README.txt'),
  'TESTDISC 7 - PROGRAM.514 und 515 komplett genullt.\r\n\r\n' +
  'Der franzoesische Patch hat diese beiden Dateien zu 97% ersetzt -\r\n' +
  'vermutlich Buch-Grafik/Font.\r\n');
console.log('fertig');
