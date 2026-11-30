// r316a.js — Umlaut-Glyphen fuer die PROGRAM.004-Fonts erzeugen und anzeigen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');

const FONTS = [
  { name: '8x12', start: 0x15774, w: 8, h: 12, first: 0x21, shiftUpper: 2, dotRow: 0 },
  { name: '8x15', start: 0x15c3a, w: 8, h: 15, first: 0x21, shiftUpper: 2, dotRow: 1 },
];

function getGlyph(f, code) {
  const gb = Math.ceil(f.w * f.h / 8);
  const o = f.start + (code - f.first) * gb;
  const rows = [];
  for (let y = 0; y < f.h; y++) {
    const r = [];
    for (let x = 0; x < f.w; x++) {
      const bit = y * f.w + x;
      r.push((P4[o + (bit >> 3)] >> (7 - (bit & 7))) & 1);
    }
    rows.push(r);
  }
  return rows;
}
function makeUmlaut(base, f, upper) {
  const rows = Array.from({ length: f.h }, () => new Array(f.w).fill(0));
  const shift = upper ? f.shiftUpper : 0;
  for (let y = 0; y < f.h; y++) {
    const sy = y - shift;
    if (sy < 0 || sy >= f.h) continue;
    for (let x = 0; x < f.w; x++) rows[y][x] = base[sy][x];
  }
  // Punkte
  const dy = f.dotRow;
  rows[dy][2] = 1; rows[dy][3] = 1;
  rows[dy][5] = 1; rows[dy][6] = 1;
  if (f.h >= 15) { rows[dy + 1] && (rows[dy + 1][2] = 1, rows[dy + 1][3] = 1, rows[dy + 1][5] = 1, rows[dy + 1][6] = 1); }
  return rows;
}
function makeSharpS(f) {
  const pat = [
    '........',
    '.###....',
    '.#..#...',
    '.#...#..',
    '.#...#..',
    '.#..#...',
    '.###....',
    '.#..#...',
    '.#...#..',
    '.#...#..',
    '.##..#..',
  ];
  const rows = Array.from({ length: f.h }, () => new Array(f.w).fill(0));
  const off = f.h >= 15 ? 2 : 0;
  for (let y = 0; y < pat.length; y++) {
    for (let x = 0; x < 8; x++) if (pat[y][x] === '#') rows[y + off][x] = 1;
  }
  return rows;
}
function show(rows, tag) {
  console.log('--- ' + tag);
  for (const r of rows) console.log('  ' + r.map(v => v ? '#' : '.').join(''));
}
for (const f of FONTS) {
  const a = getGlyph(f, 0x61), o = getGlyph(f, 0x6f), u = getGlyph(f, 0x75);
  const A = getGlyph(f, 0x41), O = getGlyph(f, 0x4f), U = getGlyph(f, 0x55);
  show(makeUmlaut(a, f, false), f.name + ' ae');
  show(makeUmlaut(o, f, false), f.name + ' oe');
  show(makeUmlaut(u, f, false), f.name + ' ue');
  show(makeSharpS(f), f.name + ' ss');
  show(makeUmlaut(A, f, true), f.name + ' AE');
  show(makeUmlaut(O, f, true), f.name + ' OE');
  show(makeUmlaut(U, f, true), f.name + ' UE');
}
