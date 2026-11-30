// r510a.js — Testdisc 12: Glyphen e/a/o im 8x15-Font nullen (nutzt das Buch diese Schrift?)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const dir = 'Buchtest12';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const disc = makeFsm(fs.readFileSync(SRC));
const f = disc.lookup('D_SAVIOR/PROGRAM.004');
const p4 = Buffer.from(disc.readFile('D_SAVIOR/PROGRAM.004'));
const start = 0x15c3a, h = 15, first = 0x21;
for (const code of [0x65, 0x61, 0x6f, 0x72]) { // e a o r
  const o = start + (code - first) * h;
  for (let i = 0; i < h; i++) p4[o + i] = 0;
  console.log('genullt: Glyph 0x' + code.toString(16) + ' @0x' + o.toString(16));
}
const track = Buffer.from(fs.readFileSync(SRC));
for (let i = 0; i < p4.length; i++) {
  const lba = f.extent + Math.floor(i / 2048);
  track[lba * 2352 + 16 + (i % 2048)] = p4[i];
}
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest12) (Track 1).bin'), track);
let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Buchtest12) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Buchtest12) (Track 2).bin');
fs.writeFileSync(path.join(dir, 'Dark Savior (Buchtest12).cue'), cue);
const t2 = path.join(dir, 'Dark Savior (Buchtest12) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
fs.writeFileSync(path.join(dir, 'README.txt'),
  'TESTDISC 12 - Glyphen e/a/o/r in der 8x15-Dialogschrift (PROGRAM.004) genullt.\r\n\r\n' +
  'Wenn im Buch die Buchstaben e/a/o/r fehlen, benutzt das Buch dieselbe Schrift.\r\n');
console.log('fertig');
