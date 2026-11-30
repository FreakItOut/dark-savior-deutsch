// r708a.js - Buchtext mit der 8x12-Schrift als ASCII-Kunst rendern (Beweis der Codes/Breiten)
// Aufruf: node _tools/r708a.js "<Text>" [datei] [--scale=1]
//   Text: Zeilenumbruch mit "|" ; Umlaute direkt als ä ö ü ß Ä Ö Ü
const fs = require('fs');

const text = process.argv[2] || 'Blaue Rose';
const fileArg = process.argv.find(a => /\.bin$/i.test(a)) || '_work/buch_PROGRAM004.bin';
const buf = fs.readFileSync(fileArg);
const GLYPHS = 0x15774;          // Datei-Offset 8x12-Glyphen
const WIDTHS = 0x15BDC;          // Datei-Offset Breitentabelle
const SPACING = 2;

function ch2code(ch) {
  if (ch === ' ') return 0x20;
  const um = { 'ä': 0x5b, 'ö': 0x5c, 'ü': 0x5d, 'ß': 0x5e, 'Ä': 0x5f, 'Ö': 0x60, 'Ü': 0x7b };
  if (um[ch] !== undefined) return um[ch];
  const a = ch.charCodeAt(0);
  if (a >= 0x30 && a <= 0x39) return 0x21 + (a - 0x30);
  if (a >= 0x21 && a <= 0x2F) return 0x21 + 10 + (a - 0x21);
  if (a >= 0x3A && a <= 0x40) return 0x21 + 25 + (a - 0x3A);
  if (a >= 0x41 && a <= 0x7E) return a;
  throw new Error('kein Buchfont-Zeichen: ' + ch);
}

function renderLine(line) {
  const W = line.length ? line.split('').reduce((s, ch) => {
    const c = ch2code(ch);
    return s + (c === 0x20 ? 8 : buf[WIDTHS + c - 0x21] + SPACING);
  }, 0) : 0;
  const H = 12;
  const rows = Array.from({ length: H }, () => new Array(Math.max(W, 1)).fill(' '));
  let x = 0;
  for (const ch of line) {
    const code = ch2code(ch);
    if (code === 0x20) { x += 8; continue; }
    const o = GLYPHS + (code - 0x21) * 12;
    for (let y = 0; y < H; y++) {
      for (let b = 0; b < 8; b++) {
        if ((buf[o + y] >> (7 - b)) & 1) rows[y][x + b] = '#';
      }
    }
    x += buf[WIDTHS + code - 0x21] + SPACING;
  }
  return rows.map(r => r.join('').replace(/\s+$/, ''));
}

for (const line of text.split('|')) {
  console.log('+ ' + '-'.repeat(0));
  for (const r of renderLine(line)) console.log('|' + r);
  console.log('');
}
