// ssrender.js — Der Komplett-Render: die NBG0-Map + die Tiles + die Palette = der Screen!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');

// Das korrekte YSS-Layout (per retroreversing):
// VDP2-Block: die regs (0x124) + die VRAM (0x80000) + die CRAM (0x1000)
const VDP2_DATA = 0x1c7bd6;
const VRAM = VDP2_DATA + 0x124;
const CRAM = VRAM + 0x80000;

// Die Register (die Werte von ssregs):
// MPABN0 = 0x3E3E -> die NBG0 maps A/B @0x3E*0x2000 = 0x7C000
// PNCN0 = 0xC0EC -> 1-word names
// CHCTLA = 0x1000 -> ???
const MAP = 0x7C000;

// Die Tile-Dekodierung: die 4bpp 8x8 = 32 B, die char# = name&0xFFF
// Der Pixelwert = das Nibble -> die CRAM-Farbe (RGB555)
function renderScreen(outName) {
  const W = 352, H = 240;
  const pixels = new Array(W * H);
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      // Die Zelle
      const cx = Math.floor(px / 8), cy = Math.floor(py / 8);
      // Die Map: 64 breit, die A/B-Planes = 2×32 hoch?? -> die einfache 64x64-Map
      const o = VRAM + MAP + (cy * 64 + cx) * 2;
      const name = ss[o] | (ss[o + 1] << 8);
      const ch = name & 0xFFF;
      const pal = (name >> 12) & 0xF;
      // Die Tile: die 4bpp 8x8
      const tx = px & 7, ty = py & 7;
      const to = VRAM + ch * 32 + ty * 4 + (tx >> 1);
      const b = ss[to];
      const nib = (tx & 1) ? (b & 0xF) : (b >> 4);
      // Die Farbe: die CRAM @pal*32+nib (die 16-Farb-Palette pro Palette-Bank: die 32 B??)
      // die CRAM: 4 KB = 2048 u16; die Palette-Bank = 16 Farben = 32 B; die Bank = pal
      const co = CRAM + (pal * 16 + nib) * 2;
      const cv = ss[co] | (ss[co + 1] << 8);
      let r = ((cv >> 10) & 0x1F) * 8, g = ((cv >> 5) & 0x1F) * 8, bl = (cv & 0x1F) * 8;
      if (nib === 0) { r = g = bl = 255; } // die Farbe 0 = weiß (die Transparenz-Markierung)
      pixels[py * W + px] = [r, g, bl];
    }
  }
  // Das BMP schreiben
  const rowSize = Math.ceil(W * 3 / 4) * 4;
  const dataSize = rowSize * H;
  const b = Buffer.alloc(54 + dataSize);
  b.write('BM', 0);
  b.writeUInt32LE(54 + dataSize, 2);
  b.writeUInt32LE(54, 10);
  b.writeUInt32LE(40, 14);
  b.writeInt32LE(W, 18);
  b.writeInt32LE(H, 22);
  b.writeUInt16LE(1, 26);
  b.writeUInt16LE(24, 28);
  b.writeUInt32LE(dataSize, 34);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = pixels[(H - 1 - y) * W + x];
    const o = 54 + y * rowSize + x * 3;
    b[o] = p[2]; b[o + 1] = p[1]; b[o + 2] = p[0];
  }
  fs.writeFileSync(outName, b);
  console.log('Der Screen gerendert: ' + outName);
}
renderScreen('_work/ss_screen_nbg0.bmp');

// Die Roh-Namen der Box-Zeilen (18-27) dumpen
console.log('\n=== Die Roh-Namen @0x7C000, die Zeilen 17-28: ===');
for (let r = 17; r < 29; r++) {
  let h = '';
  for (let c = 0; c < 40; c++) {
    const o = VRAM + 0x7C000 + (r * 64 + c) * 2;
    const v = ss[o] | (ss[o + 1] << 8);
    h += v.toString(16).padStart(4, '0') + ' ';
  }
  console.log('  r' + String(r).padStart(2) + ': ' + h);
}
