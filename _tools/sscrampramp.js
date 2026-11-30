// sscrampramp.js — Die CRAM-Rampen finden: 16-Eintritte monotone Helligkeit = die Textur-Palette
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
  const V2 = blocks.find(b => b.tag === 'VDP2');
  return { ss, CRAM: V2.data + 0x124 + 0x80000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const C = A.CRAM;

// Die Helligkeit pro CRAM-Eintrag
const lum = [];
for (let i = 0; i < 2048; i++) {
  const v = A.ss[C + i * 2] | (A.ss[C + i * 2 + 1] << 8);
  const r = (v >> 10) & 0x1F, g = (v >> 5) & 0x1F, b = v & 0x1F;
  lum.push([Math.round((r + g + b) / 3), v]);
}

// Die 16er-Fenster mit monotoner/gleichmaessiger Rampe
console.log('=== Die 16er-Rampen (die monotonen Helligkeitsfolgen) ===');
for (let s = 0; s + 16 <= 2048; s++) {
  let mono = true, sumD = 0, neg = 0, pos = 0;
  for (let k = s; k < s + 15; k++) {
    const d = lum[k + 1][0] - lum[k][0];
    sumD += d;
    if (d > 0) pos++; if (d < 0) neg++;
  }
  const span = lum[s + 15][0] - lum[s][0];
  // Die Rampe: die Gesamtdifferenz >= 8, die meiste Schritte in EINE Richtung
  if (Math.abs(span) >= 8 && Math.max(pos, neg) >= 12) {
    const dir = span > 0 ? 'aufhellend' : 'abdunkelnd';
    console.log('CRAM 0x' + s.toString(16).padStart(3, '0') + ' (' + dir + ', Spanne ' + span + '): ' +
      lum.slice(s, s + 16).map(l => l[0]).join(','));
  }
}

// Die CRAM[0..31] direkt
console.log('\n=== CRAM 0-31 (Index: Helligkeit | RGB555) ===');
for (let i = 0; i < 32; i += 8) {
  console.log(i + '-' + (i + 7) + ': ' + lum.slice(i, i + 8).map(l => l[0] + '|0x' + l[1].toString(16).padStart(4, '0')).join(' '));
}
