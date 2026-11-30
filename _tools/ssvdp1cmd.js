// ssvdp1cmd.js — Die VDP1-Command-Liste parsen: die Box-Textur finden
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
  const V2 = blocks.find(b => b.tag === 'VDP2');
  return { ss, V1VRAM: V1.data + 0x32, V2regs: V2.data };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const V = A.V1VRAM;
const rd16 = o => A.ss[V + o] | (A.ss[V + o + 1] << 8);

console.log('=== Die VDP1-Command-Liste (ab VRAM 0) ===');
let addr = 0;
for (let c = 0; c < 24; c++) {
  const ctrl = rd16(addr), pmod = rd16(addr + 4), colr = rd16(addr + 8);
  const srca = rd16(addr + 0x0A), size = rd16(addr + 0x0C);
  const xa = rd16(addr + 0x0E) | 0, ya = rd16(addr + 0x10) | 0;
  const xb = rd16(addr + 0x12) | 0, yb = rd16(addr + 0x14) | 0;
  const xc = rd16(addr + 0x16) | 0, yc = rd16(addr + 0x18) | 0;
  const cmd = (ctrl >> 3) & 0xF, mode = ctrl & 7;
  const w = (size & 0xFFF) + 1, h = ((size >> 8) & 0xFF) + 1; // hmm: H = bits 8-15
  const pmodeNames = ['SPR', 'SPR', 'SPR', 'SPR', 'POLY', 'POLY', 'POLY', 'POLY'];
  console.log('CMD@0x' + addr.toString(16).padStart(4, '0') +
    ' ctrl=0x' + ctrl.toString(16).padStart(4, '0') +
    ' (Jump' + mode + ', ' + (cmd === 0 ? 'DRAW' : cmd === 1 ? 'DRAW' : cmd === 2 ? 'DRAW' : cmd === 4 ? 'DRAW' : cmd === 5 ? 'USER' : cmd === 8 ? 'SYSCLIP' : cmd === 9 ? 'USERCLIP' : cmd === 0xA ? 'LOCAL' : cmd === 0xB ? 'NOP' : cmd === 0xC ? 'TEXTP' : 'END(' + cmd + ')') + ')' +
    ' pmod=0x' + pmod.toString(16).padStart(4, '0') +
    ' colr=0x' + colr.toString(16).padStart(4, '0') +
    ' srca=0x' + srca.toString(16).padStart(4, '0') +
    ' size=' + w + 'x' + h +
    ' A=(' + xa + ',' + ya + ') B=(' + xb + ',' + yb + ') C=(' + xc + ',' + yc + ')');
  if (cmd === 7 || ((ctrl >> 3) & 0xF) === 7) break; // END
  const link = rd16(addr + 2);
  addr = link ? link : addr + 0x20;
  if (addr >= 0x80000) break;
}

// Das Histogramm der heissen Region 0x51400-0x52800
const hist = {};
for (let k = 0x51400; k < 0x52800; k++) {
  const b = A.ss[V + k];
  hist[b] = (hist[b] || 0) + 1;
}
console.log('\n=== Das Byte-Histogramm VDP1-VRAM 0x51400-0x52800 ===');
console.log(Object.entries(hist).sort((a, b) => b[1] - a[1]).slice(0, 16).map(([k, v]) => k + ':' + v).join(' '));
