// r493a.js — Testdisc 9: alle bisherigen Kandidaten GLEICHZEITIG nullen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const dir = 'Buchtest9';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const disc = makeFsm(fs.readFileSync(SRC));
const track = Buffer.from(fs.readFileSync(SRC));
const nums = [495, 496, 497, 498, 499, 500, 501, 502, 503, 504, 505, 514, 515];
for (const n of nums) {
  const name = 'D_SAVIOR/PROGRAM.' + n;
  let f, d;
  try { f = disc.lookup(name); d = disc.readFile(name); } catch (e) { console.log('fehlt: ' + n); continue; }
  for (let i = 0; i < d.length; i++) {
    const lba = f.extent + Math.floor(i / 2048);
    track[lba * 2352 + 16 + (i % 2048)] = 0;
  }
  console.log('genullt: ' + name + ' (' + d.length + ' B)');
}
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest9) (Track 1).bin'), track);
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Buchtest9) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Buchtest9) (Track 2).bin');
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest9).cue'), cue);
const t2 = path.join(dir, 'Dark Savior (Buchtest9) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(dir, 'README.txt'),
  'TESTDISC 9 - Sammeltest: 495-505, 514, 515 komplett genullt.\r\n\r\n' +
  'Buch pruefen. Wenn jetzt etwas fehlt, halbieren wir die Liste.\r\n' +
  'Wenn das Spiel vorher abstuerzt, sind die Dateien fuer den Ablauf noetig.\r\n');
console.log('fertig');
