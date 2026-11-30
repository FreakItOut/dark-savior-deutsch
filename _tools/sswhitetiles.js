// sswhitetiles.js — Die weissen 8x8-Tiles im VDP2-VRAM = DIE DIALOG-FONT!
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
  return { ss, VRAM: V2.data + 0x124 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const V = A.VRAM;
const tiles = [];
for (let o = 0; o < 0x80000; o += 32) {
  let c0 = 0, cAA = 0, cF = 0;
  for (let k = 0; k < 32; k++) {
    const b = A.ss[V + o + k];
    for (const n of [b >> 4, b & 0xF]) {
      if (n === 0) c0++; else if (n <= 5) cAA++; else if (n === 0xF) cF++;
    }
  }
  // Die Font-Tiles: weisser Kern (0) + AA (1-5), wenig Rest
  if (c0 >= 3 && c0 <= 30 && cAA >= 4 && (c0 + cAA) >= 10 && (64 - c0 - cAA - cF) <= 6) {
    tiles.push({ o, c0, cAA });
  }
}
console.log('Die Weiss-Tiles: ' + tiles.length);
tiles.sort((a, b) => b.c0 - a.c0);
const list = tiles.slice(0, 192);
console.log('Die Top-10: ' + list.slice(0, 10).map(t => '0x' + t.o.toString(16) + '(0:' + t.c0 + ')').join(' '));

const COLS = 24, W = COLS * 8, H = Math.ceil(list.length / COLS) * 8;
const rs = Math.ceil(W * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rs * H);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * H, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * H, 34);
list.forEach((t, ci) => {
  const gx = (ci % COLS) * 8, gy = Math.floor(ci / COLS) * 8;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const b = A.ss[V + t.o + y * 4 + (x >> 1)];
    const n = ((x & 1) ? (b & 0xF) : (b >> 4)) & 0xF;
    // 0 = weiss (Text!), 1-5 = grau, F = schwarz
    const v = n === 0 ? 255 : n === 0xF ? 0 : Math.round(40 + n * 12);
    const o = 54 + (H - 1 - (gy + y)) * rs + (gx + x) * 3;
    bmp[o] = v; bmp[o + 1] = v; bmp[o + 2] = v;
  }
});
fs.writeFileSync('_work/whitetiles.bmp', bmp);
console.log('_work/whitetiles.bmp (' + W + 'x' + H + ')');
