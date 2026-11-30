// rosetta_final.js — Die volle Dialog-Kette: 514-char → 496-list → cell → 506-Tile → RENDER
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E6 = eu.readFile('D_SAVIOR/PROGRAM.496');
const E5 = eu.readFile('D_SAVIOR/PROGRAM.505');
const B6 = eu.readFile('D_SAVIOR/PROGRAM.506');

// 1) Die 496-Cell-Liste @178437..198462 als LE16 (stride 2)
const ST = 178437, EN = 198462;
const list = [];
for (let o = ST; o + 1 < EN; o += 2) {
  list.push(E6[o] | (E6[o + 1] << 8));
}
console.log('Liste: ' + list.length + ' Einträge, non-zero: ' + list.filter(v => v).length);

// 2) Die 514-Test-Chars (Zeile-1 = 6x 0x90; Zeile-2 = 0x90 98 9d a1 ab b1 b9 bf c4 cb d3 d9 e0 e7 f0 f8)
const testChars = [0x90, 0x98, 0x9d, 0xa1, 0xab, 0xb1, 0xb9, 0xbf, 0xc4, 0xcb, 0xd3, 0xd9, 0xe0, 0xe7, 0xf0, 0xf8];

// 3) Der Tile-Renderer (506 und 505 als Bank-Kandidaten, cell*32-Basis)
function nib(v) { return v === 0 ? ' ' : v <= 4 ? '#' : v <= 8 ? '+' : '.'; }
function renderTile(bank, base, cell, tag) {
  const off = base + cell * 32;
  let out = tag + ' cell=' + cell.toString(16).padStart(4, '0') + ' @' + off + ':\n';
  for (let y = 0; y < 8; y++) {
    let s = '  ';
    for (let x = 0; x < 4; x++) {
      const v = bank[off + y * 4 + x];
      s += nib(v >> 4) + nib(v & 15);
    }
    out += s + '\n';
  }
  return out;
}

// 4) Die Tests: für jeden Test-Char → list[i] = cell → Tile in 506@139776 und 505@54656 etc.
const bases = [['506@139776', B6, 139776], ['505@54656', E5, 54656], ['505@46848', E5, 46848]];
for (const cp of testChars.slice(0, 8)) {
  const cell = list[cp];
  console.log('\n--- char 0x' + cp.toString(16) + ' → list-entry = ' + (cell ? '0x' + cell.toString(16) : '0 (GAP)'));
  if (!cell) continue;
  for (const [tag, bank, base] of bases) {
    if (base + cell * 32 + 32 <= bank.length) console.log(renderTile(bank, base, cell, '  ' + tag));
  }
}
