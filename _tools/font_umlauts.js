// font_umlauts.js — Umlaut-Glyphen + Breitentabelle in den zwei Dialogschriften
// (PROGRAM.004: 8x12 @0x15774 + Breiten @0x15BDC, 8x15 @0x15C3A + Breiten @0x16207)
// Belegung: 5B=ae 5C=oe 5D=ue 5E=ss 5F=AE 60=OE 7B=UE
//
// WICHTIG (R.208): Das Spiel setzt Text PROPORTIONAL. Direkt hinter jeder
// Schrift liegt eine Tabelle mit der Zeichenbreite (Wert = Tintenbreite des
// Glyphs, Index = Code - 0x21). Fuer die Umlaut-Codes standen dort die
// Breiten von [ \ ] ^ _ ` { - dadurch wurde der Abstand nach Umlauten falsch.
// Die Tabelle wird jetzt auf die Breite des Grundbuchstabens gesetzt.
const FONTS = [
  { name: '8x12', start: 0x15774, w: 8, h: 12, first: 0x21, shiftUpper: 2, dotRows: [1], widthTable: 0x15bdc, widthCount: 94 },
  { name: '8x15', start: 0x15c3a, w: 8, h: 15, first: 0x21, shiftUpper: 2, dotRows: [1, 2], widthTable: 0x16207, widthCount: 99 },
];
// [Zielcode, Grundbuchstabe, Grossbuchstabe?, Punktspalten]
const MAP = [
  [0x5b, 0x61, false, [0, 1, 4, 5]], // ae <- a
  [0x5c, 0x6f, false, [0, 1, 4, 5]], // oe <- o
  [0x5d, 0x75, false, [1, 2, 4, 5]], // ue <- u
  [0x5f, 0x41, true, [1, 2, 4, 5]],  // AE <- A
  [0x60, 0x4f, true, [1, 2, 4, 5]],  // OE <- O
  [0x7b, 0x55, true, [1, 2, 4, 5]],  // UE <- U
];
// Feinschliff je Schrift (a ist in 8x15 nur 5 px breit)
const DOTS_8x15 = { 0x5b: [0, 1, 3, 4] };

function getGlyph(prog, f, code) {
  const gb = Math.ceil(f.w * f.h / 8);
  const o = f.start + (code - f.first) * gb;
  const rows = [];
  for (let y = 0; y < f.h; y++) {
    const r = [];
    for (let x = 0; x < f.w; x++) {
      const bit = y * f.w + x;
      r.push((prog[o + (bit >> 3)] >> (7 - (bit & 7))) & 1);
    }
    rows.push(r);
  }
  return rows;
}
function putGlyph(prog, f, code, rows) {
  const gb = Math.ceil(f.w * f.h / 8);
  const o = f.start + (code - f.first) * gb;
  for (let i = 0; i < gb; i++) prog[o + i] = 0;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (!rows[y][x]) continue;
    const bit = y * f.w + x;
    prog[o + (bit >> 3)] |= 1 << (7 - (bit & 7));
  }
}
function umlautFrom(base, f, upper, cols) {
  const rows = Array.from({ length: f.h }, () => new Array(f.w).fill(0));
  const shift = upper ? f.shiftUpper : 0;
  for (let y = 0; y < f.h; y++) {
    const sy = y - shift;
    if (sy < 0 || sy >= f.h) continue;
    for (let x = 0; x < f.w; x++) rows[y][x] = base[sy][x];
  }
  for (const y of f.dotRows) for (const x of cols) rows[y][x] = 1;
  return rows;
}
function sharpS(f) {
  // beginnt bei x=0 (wie alle Zeichen), Oberkante y=1, Unterkante Grundlinie
  const pat = [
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
  ].map((s) => s.slice(1) + '.');
  const rows = Array.from({ length: f.h }, () => new Array(f.w).fill(0));
  for (let y = 0; y < pat.length; y++) for (let x = 0; x < 8; x++) if (pat[y][x] === '#') rows[y + 1][x] = 1;
  return rows;
}
function patchWidths(prog, f) {
  const at = (code) => f.widthTable + (code - f.first);
  for (const [dst, src] of MAP) prog[at(dst)] = prog[at(src)];
  // scharfes S: 1 px breiter als s
  prog[at(0x5e)] = Math.min(8, prog[at(0x73)] + 1);
}
function patchFonts(prog) {
  for (const f of FONTS) {
    for (const [dst, src, upper, cols] of MAP) {
      const dotCols = (f.h === 15 && DOTS_8x15[dst]) ? DOTS_8x15[dst] : cols;
      putGlyph(prog, f, dst, umlautFrom(getGlyph(prog, f, src), f, upper, dotCols));
    }
    putGlyph(prog, f, 0x5e, sharpS(f));
    patchWidths(prog, f);
  }
  return prog;
}
module.exports = { patchFonts, FONTS, MAP };
