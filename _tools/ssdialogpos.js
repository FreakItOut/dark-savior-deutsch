// ssdialogpos.js — Die Commands im Dialogbox-Bereich (die Text-Sprites!)
const fs = require('fs');
function load(p) {
  const ss = fs.readFileSync(p);
  const u32 = o => ss.readUInt32LE(o);
  const blocks = [];
  let off = 20;
  while (off + 12 <= ss.length) {
    const tag = ss.slice(off, off + 4).toString('latin1');
    const ver = u32(off + 4), size = u32(off + 8);
    if (size === 0 || size > 0x900000 || off + 12 + size > ss.length) break;
    blocks.push({ tag, data: off + 12 });
    off += 12 + size;
  }
  const V1 = blocks.find(b => b.tag === 'VDP1');
  return { ss, V1D: V1.data };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const VRAM = A.V1D + 0x34;
const rdBE = o => (A.ss[VRAM + o] << 8) | A.ss[VRAM + o + 1];
const s14 = v => (v & 0x2000) ? v - 0x4000 : v;

// ALLE 0x20-Adressen (nicht nur der Walk!): die Sprite-Commands mit Ziel im Dialogbereich
const found = [];
for (let o = 0; o < 0x80000; o += 0x20) {
  const ctrl = rdBE(o);
  if ((ctrl & 0xF000) === 0xF000) continue;
  const type = ctrl & 0xF;
  if (type > 3) continue;
  const pmod = rdBE(o + 4), colr = rdBE(o + 6), srca = rdBE(o + 8), size = rdBE(o + 0xA);
  const xa = s14(rdBE(o + 0xC)), ya = s14(rdBE(o + 0xE));
  const xb = s14(rdBE(o + 0x10)), yb = s14(rdBE(o + 0x12));
  // Der Dialogbereich: x 40..680, y 200..450 (in der 704x448-Flaeche)
  if (xa > 30 && xa < 690 && ya > 180 && ya < 460 && xb > 0 && yb > 0) {
    const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
    found.push({ o, type, w, h, xa, ya, xb, yb, tex: srca * 8, colr, cm: (pmod >> 3) & 7 });
  }
}
console.log('Die Dialogbereich-Commands: ' + found.length);
for (const f of found.slice(0, 60)) {
  console.log('@0x' + f.o.toString(16) + ' typ' + f.type + ' ' + f.w + 'x' + f.h + ' TEX=0x' + f.tex.toString(16) +
    ' CM' + f.cm + ' COLR=0x' + f.colr.toString(16) + ' A=(' + f.xa + ',' + f.ya + ') B=(' + f.xb + ',' + f.yb + ')');
}
