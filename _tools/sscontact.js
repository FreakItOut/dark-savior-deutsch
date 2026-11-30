// sscontact.js — Der Kontaktbogen: 122 Kandidaten als 128x61-Thumbnails
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const F = eu.readFile('D_SAVIOR/PROGRAM.056');
const pix = (base, x, y) => { const b = F[base + y * 64 + (x >> 1)] || 0; return (x & 1) ? (b >> 4) : (b & 0xF); };
// Kandidaten neu berechnen (wie ssfontscan4)
const cands = [];
for (let s = 0; s + 244 * 64 <= F.length; s += 2048) {
  let bands = 0, inB = false, bandRows = 0;
  for (let y = 0; y < 244; y++) {
    let d = 0;
    for (let x = 0; x < 128; x++) if (pix(s, x, y) <= 1) d++;
    if (d > 3) { if (!inB) { bands++; inB = true; } bandRows++; } else inB = false;
  }
  if (bands >= 3) cands.push({ s, bands, bandRows });
}
cands.sort((a, b) => (b.bands * 100 + b.bandRows) - (a.bands * 100 + a.bandRows));
const list = cands.slice(0, 60);
const TW = 128, TH = 61, COLS = 6;
const rows = Math.ceil(list.length / COLS);
const W = TW * COLS, H = TH * rows;
const rs = Math.ceil(W * 3 / 4) * 4;
const bmp = Buffer.alloc(54 + rs * H);
bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * H, 2); bmp.writeUInt32LE(54, 10);
bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * H, 34);
list.forEach((c, ci) => {
  const gx = (ci % COLS) * TW, gy = Math.floor(ci / COLS) * TH;
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
    let best = 0xF;
    for (let k = 0; k < 4; k++) {
      const n = pix(c.s, x, y * 4 + k);
      if (n <= 1) { best = 0; break; }
      if (n < best) best = n;
    }
    const v = best === 0 ? 0 : best === 0xF ? 255 : Math.round(255 * best / 0xF);
    const o = 54 + (H - 1 - (gy + y)) * rs + (gx + x) * 3;
    bmp[o] = v; bmp[o + 1] = v; bmp[o + 2] = v;
  }
});
fs.writeFileSync('_work/contact.bmp', bmp);
console.log('_work/contact.bmp (' + W + 'x' + H + '), ' + list.length + ' Kandidaten');
console.log('Die Reihenfolge: ' + list.slice(0, 12).map(c => c.s).join(', '));
