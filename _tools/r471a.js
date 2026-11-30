// r471a.js — Testdiscs 3 und 4 bauen
// 3: PROGRAM.496 0x21800..0x22800 nullen (der Bereich, der im State als Textur auftaucht)
// 4: PROGRAM.495 0x10300..0x10A00 nullen (groesster FR-Aenderungsblock)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');

function build(dir, tag, file, A, B, desc) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  const SRC = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
  const disc = makeFsm(fs.readFileSync(SRC));
  const f = disc.lookup(file);
  const prog = Buffer.from(disc.readFile(file));
  for (let i = A; i < B; i++) prog[i] = 0;
  const track = Buffer.from(fs.readFileSync(SRC));
  for (let i = 0; i < prog.length; i++) {
    const lba = f.extent + Math.floor(i / 2048);
    track[lba * 2352 + 16 + (i % 2048)] = prog[i];
  }
  fs.writeFileSync(path.join(dir, 'Dark Savior (' + tag + ') (Track 1).bin'), track);
  let cue = fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch).cue', 'utf8');
  cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (' + tag + ') (Track 1).bin')
           .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (' + tag + ') (Track 2).bin');
  fs.writeFileSync(path.join(dir, 'Dark Savior (' + tag + ').cue'), cue);
  const t2 = path.join(dir, 'Dark Savior (' + tag + ') (Track 2).bin');
  if (!fs.existsSync(t2)) fs.linkSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 2).bin', t2);
  fs.writeFileSync(path.join(dir, 'README.txt'),
    desc + '\r\n\r\nBitte frisch booten, Memory-Card-Spielstand laden, Buch -> DATA-Seite.\r\n');
  console.log(dir + ': ' + file + ' 0x' + A.toString(16) + '..0x' + B.toString(16) + ' genullt');
}
build('Buchtest3', 'Buchtest3', 'D_SAVIOR/PROGRAM.496', 0x21800, 0x22800,
  'TESTDISC 3 - PROGRAM.496, Bereich 0x21800..0x22800 (6 KB) genullt.\r\n' +
  'Das ist der Bereich, der im Save State als Textur in VDP1-VRAM auftauchte.');
build('Buchtest4', 'Buchtest4', 'D_SAVIOR/PROGRAM.495', 0x10300, 0x10a00,
  'TESTDISC 4 - PROGRAM.495, Bereich 0x10300..0x10A00 (7 KB) genullt.\r\n' +
  'Das ist der groesste Block, den der franzoesische Patch uebersetzt hat.');
