// ssframe.js — Das VDP1-Framebuffer aus dem Save-State als BMP rendern!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');

// Der VDP1-Block: data @0x107b96 = VRAM 512K, dann FB 256K (512x256x2 = 0x40000)
const VDP1 = 0x107b96;
const FB = VDP1 + 0x80000;
const W = 512, H = 256;

// Das BMP schreiben (24bpp, unten-nach-oben)
function writeBmp(pixels, w, h, out) {
  const rowSize = Math.ceil(w * 3 / 4) * 4;
  const dataSize = rowSize * h;
  const fileSize = 54 + dataSize;
  const b = Buffer.alloc(fileSize);
  b.write('BM', 0);
  b.writeUInt32LE(fileSize, 2);
  b.writeUInt32LE(54, 10);
  b.writeUInt32LE(40, 14);
  b.writeInt32LE(w, 18);
  b.writeInt32LE(h, 22);
  b.writeUInt16LE(1, 26);
  b.writeUInt16LE(24, 28);
  b.writeUInt32LE(dataSize, 34);
  for (let y = 0; y < h; y++) {
    const srcRow = h - 1 - y;
    for (let x = 0; x < w; x++) {
      const rgb = pixels[srcRow * w + x];
      const o = 54 + y * rowSize + x * 3;
      b[o] = rgb[2]; b[o + 1] = rgb[1]; b[o + 2] = rgb[0];
    }
  }
  fs.writeFileSync(out, b);
  console.log('BMP geschrieben: ' + out + ' (' + w + 'x' + h + ')');
}

// Das FB dekodieren: RGB555 (bit15 = transparency; yabause = 1-5-5-5)
const pixels = [];
let transparent = 0, content = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const o = FB + (y * W + x) * 2;
    const v = ss[o] | (ss[o + 1] << 8);
    if ((v & 0x8000) === 0) { transparent++; pixels.push([0, 0, 0]); continue; }
    content++;
    const r = ((v >> 10) & 0x1F) * 8;
    const g = ((v >> 5) & 0x1F) * 8;
    const b = (v & 0x1F) * 8;
    pixels.push([r, g, b]);
  }
}
console.log('FB-Pixel: ' + content + ' sichtbar, ' + transparent + ' transparent');
writeBmp(pixels, W, H, '_work/ss_frame_vdp1.bmp');

// Der 2. FB-Kandidat: direkt nach dem ersten (0x187b96+0x20000?)
const FB2 = FB + 0x20000;
let nz = 0;
for (let k = 0; k < 0x20000; k += 2) { const v = ss[FB2 + k] | (ss[FB2 + k + 1] << 8); if (v & 0x8000) nz++; }
console.log('Der FB2 @+0x20000: ' + nz + ' sichtbare Pixel');
if (nz > 1000) {
  const pixels2 = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = FB2 + (y * W + x) * 2;
    const v = ss[o] | (ss[o + 1] << 8);
    if ((v & 0x8000) === 0) { pixels2.push([0, 0, 0]); continue; }
    pixels2.push([((v >> 10) & 0x1F) * 8, ((v >> 5) & 0x1F) * 8, (v & 0x1F) * 8]);
  }
  writeBmp(pixels2, W, H, '_work/ss_frame_vdp1_fb2.bmp');
}
