// r738a.js — Ist unser Umlaut-Glyph (oe) im Menue-State im RAM/VRAM vorhanden?
const fs = require('fs');
const p4 = fs.readFileSync('_work/buch_PROGRAM004.bin');
const FONTS = [
  { name: '8x12', start: 0x15774, w: 8, h: 12, first: 0x21, code: 0x5c },
  { name: '8x15', start: 0x15c3a, w: 8, h: 15, first: 0x21, code: 0x5c },
];
function glyphBytes(f) {
  const gb = Math.ceil(f.w * f.h / 8);
  return p4.slice(f.start + (f.code - f.first) * gb, f.start + (f.code - f.first) * gb + gb);
}
function swap(b) { const o = Buffer.from(b); for (let i = 0; i + 1 < o.length; i += 2) { const t = o[i]; o[i] = o[i + 1]; o[i + 1] = t; } return o; }
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
const OTHR = 0x248d1a, OTHR_SIZE = 0x26282c;
const VDP2 = 0x1c7bda + 0x1124, VDP2_SIZE = 0x80000;
const VDP1 = 0x107b9a + 0x34, VDP1_SIZE = 0x80000;
// auch Programm 004 direkt suchen (falls geladen)
const areas = [
  ['ss-OTHR', ss.slice(OTHR, OTHR + OTHR_SIZE)],
  ['ss-VDP2', ss.slice(VDP2, VDP2 + VDP2_SIZE)],
  ['ss-VDP1', ss.slice(VDP1, VDP1 + VDP1_SIZE)],
];
for (const f of FONTS) {
  const g = glyphBytes(f);
  console.log(f.name + ' oe-Glyph: ' + g.toString('hex'));
  for (const [tag, buf] of areas) {
    for (const [tt, b] of [[tag, buf], [tag + '-sw', swap(buf)]]) {
      let p = 0; const hits = [];
      while ((p = b.indexOf(g, p)) >= 0) { hits.push(p); p++; }
      if (hits.length) console.log('  ' + tt + ': ' + hits.slice(0, 8).map(h => '0x' + h.toString(16)).join(', '));
    }
  }
  // 8x12-Glyph auch als 16-bit-Worte (falls 2-Byte-Zeichenzellen)
}
