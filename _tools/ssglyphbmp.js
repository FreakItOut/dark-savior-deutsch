// ssglyphbmp.js — Die Text-Glyphen als BMP (4bpp + LUT-Farben) — der Charset sichtbar!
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
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const VRAM = A.V1D + 0x34;
const rdBE = o => (A.ss[VRAM + o] << 8) | A.ss[VRAM + o + 1];

// Die Text-Commands (die sauberen XYs, TEX 0x201c0-0x22920)
const CMDS = [
  [0x0a20, 0x20ac0, 0xef48], [0x0a40, 0x20f40, 0xef4c], [0x0a00, 0x21840, 0xef50],
  [0x09c0, 0x20ac0, 0xef48], [0x09e0, 0x20ac0, 0xef48], [0x09a0, 0x20ac0, 0xef48],
  [0x0960, 0x20ac0, 0xef48], [0x0980, 0x20f40, 0xef4c], [0x0e40, 0x213c0, 0xef44],
  [0x0e00, 0x201c0, 0xef40],
];

// Die LUT-Farben: COLR*8 = die VDP1-VRAM-Adresse, 16 BE-Worte
function lutColors(colr) {
  const out = [];
  for (let i = 0; i < 16; i++) {
    const v = rdBE((colr * 8) + i * 2);
    const r = ((v >> 10) & 0x1F) * 8, g = ((v >> 5) & 0x1F) * 8, b = (v & 0x1F) * 8;
    out.push([r, g, b]);
  }
  return out;
}

// Das grosse BMP: die Glyphen nebeneinander, 2x skaliert
const W = 48, H = 48, SCALE = 2, N = CMDS.length;
const imgW = N * W * SCALE, imgH = H * SCALE;
const rowSize = Math.ceil(imgW * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rowSize * imgH);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rowSize * imgH, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(imgW, 18); bmp.writeInt32LE(imgH, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rowSize * imgH, 34);

CMDS.forEach(([addr, tex, colr], gi) => {
  const size = rdBE(addr + 0xA);
  const w = ((size >> 8) & 0x3F) * 8, h = size & 0xFF;
  const colors = lutColors(colr);
  for (let y = 0; y < h && y < H; y++) for (let x = 0; x < w && x < W; x++) {
    const b = A.ss[VRAM + tex + y * (w >> 1) + (x >> 1)];
    const n = (x & 1) ? (b & 0xF) : (b >> 4);
    let [r, g, bl] = colors[n] || [0, 0, 0];
    // Das Grau-Invertieren fuer die Sichtbarkeit: die LUT-Werte nehmen
    for (let sy = 0; sy < SCALE; sy++) for (let sx = 0; sx < SCALE; sx++) {
      const px = (gi * W + x) * SCALE + sx, py = y * SCALE + sy;
      const o = 54 + (imgH - 1 - py) * rowSize + px * 3;
      bmp[o] = bl; bmp[o + 1] = g; bmp[o + 2] = r;
    }
  }
});
fs.writeFileSync('_work/glyphs.bmp', bmp);
console.log('_work/glyphs.bmp: ' + imgW + 'x' + imgH + ', die Glyphen: ' + N + ' (die Texturen + die LUT-Farben)');
