// r745a.js — Kommen die Menue-Glyphen im State aus unserer 8x12/8x15-Schrift?
const fs = require('fs');
const p4 = fs.readFileSync('_work/buch_PROGRAM004.bin');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
const OTHR = 0x248d1a, OTHR_SIZE = 0x26282c;
const VDP2 = 0x1c7bda + 0x1124, VDP2_SIZE = 0x80000;
const VDP1 = 0x107b9a + 0x34, VDP1_SIZE = 0x80000;
function swap(b) { const o = Buffer.from(b); for (let i = 0; i + 1 < o.length; i += 2) { const t = o[i]; o[i] = o[i + 1]; o[i + 1] = t; } return o; }
const areas = [
  ['OTHR', ss.slice(OTHR, OTHR + OTHR_SIZE)],
  ['OTHR-sw', swap(ss.slice(OTHR, OTHR + OTHR_SIZE))],
  ['VDP2', ss.slice(VDP2, VDP2 + VDP2_SIZE)],
  ['VDP2-sw', swap(ss.slice(VDP2, VDP2 + VDP2_SIZE))],
  ['VDP1', ss.slice(VDP1, VDP1 + VDP1_SIZE)],
  ['VDP1-sw', swap(ss.slice(VDP1, VDP1 + VDP1_SIZE))],
];
function glyphs(start, w, h, first, count) {
  const gb = Math.ceil(w * h / 8), out = [];
  for (let c = 0; c < count; c++) out.push({ code: first + c, b: p4.slice(start + c * gb, start + c * gb + gb) });
  return out;
}
for (const [tag, gs] of [['8x12', glyphs(0x15774, 8, 12, 0x21, 94)], ['8x15', glyphs(0x15c3a, 8, 15, 0x21, 99)]]) {
  const nonzero = gs.filter(g => g.b.some(x => x));
  for (const [aname, a] of areas) {
    const found = new Map();
    for (const g of nonzero) {
      let p = 0, n = 0;
      while ((p = a.indexOf(g.b, p)) >= 0) { n++; p++; }
      if (n) found.set(g.code, n);
    }
    if (found.size) console.log(tag + ' in ' + aname + ': ' + found.size + ' Glyphen, z.B. ' + [...found].slice(0, 14).map(([c, n]) => '0x' + c.toString(16) + 'x' + n).join(' '));
  }
}
