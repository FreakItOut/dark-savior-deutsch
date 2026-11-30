// ssfindbox.js — Das Command mit SRCA=0xA280 (das Box-Ornament!) finden -> die Liste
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
  return { ss, V1VRAM: V1.data + 0x32 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const V = A.V1VRAM;
const rd16 = o => A.ss[V + o] | (A.ss[V + o + 1] << 8);

const TARGET = 0x51400 / 8; // = 0xA280
console.log('Die Suche nach SRCA=0x' + TARGET.toString(16) + ':');
for (let o = 0; o + 0x20 <= 0x80000; o += 2) {
  if (rd16(o + 0xA) !== TARGET) continue;
  const ctrl = rd16(o), pmod = rd16(o + 4), size = rd16(o + 0xC);
  console.log('CMD@0x' + o.toString(16) + ' ctrl=0x' + ctrl.toString(16) + ' PMOD=0x' + pmod.toString(16) +
    ' SIZE raw=0x' + size.toString(16) + ' (lo=' + (size & 0xFF) + ' hi=' + (size >> 8) + ')');
  // Die Nachbarschaft: die Commands davor und danach (die Schritte 0x20)
  for (let k = -4; k <= 8; k++) {
    const a = o + k * 0x20;
    if (a < 0 || a + 0x20 > 0x80000) continue;
    const c = rd16(a), pm = rd16(a + 4), co = rd16(a + 8), s = rd16(a + 0xA), z = rd16(a + 0xC);
    console.log('   ' + (k === 0 ? '>>' : '  ') + ' 0x' + a.toString(16) + ': ctrl=0x' + c.toString(16).padStart(4, '0') +
      ' PMOD=0x' + pm.toString(16).padStart(4, '0') + ' COLR=0x' + co.toString(16).padStart(4, '0') +
      ' SRCA=0x' + (s * 8).toString(16).padStart(5, '0') + ' size=0x' + z.toString(16).padStart(4, '0'));
  }
  console.log('');
}
