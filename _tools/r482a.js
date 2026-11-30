// r482a.js — Testdisc 5: kleine UI-Dateien 497..504 komplett nullen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const dir = 'Buchtest5';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const disc = makeFsm(fs.readFileSync(SRC));
const track = Buffer.from(fs.readFileSync(SRC));
const names = [497, 498, 499, 500, 501, 502, 503, 504].map((n) => 'D_SAVIOR/PROGRAM.' + n);
for (const name of names) {
  const f = disc.lookup(name);
  const d = disc.readFile(name);
  for (let i = 0; i < d.length; i++) {
    const lba = f.extent + Math.floor(i / 2048);
    track[lba * 2352 + 16 + (i % 2048)] = 0;
  }
  console.log('genullt: ' + name + '  (' + d.length + ' B)');
}
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest5) (Track 1).bin'), track);
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Buchtest5) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Buchtest5) (Track 2).bin');
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest5).cue'), cue);
const t2 = path.join(dir, 'Dark Savior (Buchtest5) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(dir, 'README.txt'),
  'TESTDISC 5 - PROGRAM.497..504 komplett genullt.\r\n\r\n' +
  'Wenn das Buch jetzt anders aussieht (Texte/Icons weg), liegt die Quelle hier.\r\n' +
  'Wenn das Spiel schon vorher abstuerzt, sind diese Dateien fuer den Ablauf noetig.\r\n');
console.log('fertig');
