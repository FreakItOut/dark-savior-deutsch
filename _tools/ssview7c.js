// ssview7c.js — Die VRAM @0x7C000 in 3 Interpretationen rendern
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const VRAM = 0x1c7bd6;
const CRAM = VRAM + 0x80000; // die CRAM = nach der VRAM? (oder @+0x124+0x80000 = 0x247cfa?)

// Die CRAM-Basis testen: die CRAM = die Farb-Bänder (die 0x000-Gradienten!)
function findCram() {
  // Die CRAM = 4 KB = die u16-Werte = die RGB555-Farben (die geordneten Bänder!)
  // Der Test @0x247cfa (die VRAM+0x80000) und @0x1c7bd6+0x80000
  for (const c of [0x1c7bd6 + 0x80000, 0x1c7bd6 + 0x124 + 0x80000]) {
    let h = '';
    for (let k = 0; k < 32; k += 2) {
      const v = ss[c + k] | (ss[c + k + 1] << 8);
      h += v.toString(16).padStart(4, '0') + ' ';
    }
    console.log('Die CRAM-Kandidatin @0x' + c.toString(16) + ': ' + h);
  }
}
findCram();

// Der Render: die 64×64 u16 @0x7C000 als die Pixel-Interpretationen
function render(off, w, h, mode, out) {
  const buf = Buffer.alloc(54 + Math.ceil(w * 3 / 4) * 4 * h);
  buf.write('BM', 0);
  buf.writeUInt32LE(buf.length, 2);
  buf.writeUInt32LE(54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(w, 18);
  buf.writeInt32LE(h, 22);
  buf.writeUInt16LE(1, 26);
  buf.writeUInt16LE(24, 28);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dst = 54 + y * Math.ceil(w * 3 / 4) * 4 + x * 3;
      let r = 0, g = 0, b = 0;
      if (mode === 'rgb555') {
        const o = off + (y * w + x) * 2;
        const v = ss[o] | (ss[o + 1] << 8);
        r = ((v >> 10) & 0x1F) * 8; g = ((v >> 5) & 0x1F) * 8; b = (v & 0x1F) * 8;
        if (!(v & 0x8000)) { r = 20; g = 0; b = 30; }
      } else if (mode === '4bpp') {
        // Das 4bpp: das u16 = die 4 Pixel (die Nibbles) — das 256 px breite Bitmap!
        const u16idx = y * w + x; // w = die u16-Anzahl
        const o = off + u16idx * 2;
        const v = ss[o] | (ss[o + 1] << 8);
        // x = die Pixel-Position in den Nibbles: die 4 Pixel pro u16 — die 1/4-Breite rendern?? nein:
        // Der Render = w u16 pro Zeile = die w×4 Pixel — aber die BMP = w breit...
        // Vereinfachung: das 4bpp = die Nibbles, der Render = 1 Nibble = 1 Pixel
        const nibs = [v >> 12, (v >> 8) & 0xF, (v >> 4) & 0xF, v & 0xF];
        const nib = nibs[x & 3];
        // Die Palette: die CRAM @nib*2
        const cv = ss[0x247cfa + nib * 2] | (ss[0x247cfa + nib * 2 + 1] << 8);
        r = ((cv >> 10) & 0x1F) * 8; g = ((cv >> 5) & 0x1F) * 8; b = (cv & 0x1F) * 8;
        if (nib === 0) { r = 255; g = 255; b = 255; }
      } else if (mode === '8bpp') {
        const o = off + (y * w + x);
        const v = ss[o];
        const cv = ss[0x247cfa + v * 2] | (ss[0x247cfa + v * 2 + 1] << 8);
        r = ((cv >> 10) & 0x1F) * 8; g = ((cv >> 5) & 0x1F) * 8; b = (cv & 0x1F) * 8;
        if (v === 0) { r = 255; g = 255; b = 255; }
      }
      buf[dst] = b; buf[dst + 1] = g; buf[dst + 2] = r;
    }
  }
  fs.writeFileSync(out, buf);
  console.log('Gerendert: ' + out + ' (' + mode + ')');
}
render(VRAM + 0x7C000, 64, 64, 'rgb555', '_work/v7c_rgb.bmp');
render(VRAM + 0x7C000, 128, 64, '4bpp', '_work/v7c_4bpp.bmp');
render(VRAM + 0x7C000, 128, 64, '8bpp', '_work/v7c_8bpp.bmp');
