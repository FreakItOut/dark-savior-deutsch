// r763a.js — Im State nach einem 'L'-Glyph suchen (8x16 1bpp: 13x gleicher Stab + Fuss)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
function pop(v) { let n = 0; while (v) { n += v & 1; v >>= 1; } return n; }
const hits = [];
for (let o = 0; o + 16 <= ss.length; o++) {
  const b1 = ss[o + 1];
  if (pop(b1) !== 1) continue;
  let ok = true;
  for (let k = 2; k <= 11; k++) if (ss[o + k] !== b1) { ok = false; break; }
  if (!ok) continue;
  const f = ss[o + 13];
  if (ss[o + 12] !== b1) continue;
  if (pop(f) >= 4 && (f & b1)) hits.push(o);
}
console.log('L-Kandidaten:', hits.length);
for (const o of hits.slice(0, 40)) {
  console.log('@0x' + o.toString(16) + '  ' + ss.slice(o, o + 16).toString('hex') + '  ctx=' + ss.slice(o - 8, o + 24).toString('hex'));
}
