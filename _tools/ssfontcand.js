// ssfontcand.js — Die Font-Kandidaten rendern (8x8-Zellen)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
function view(name, file, base, len) {
  const B = eu.readFile('D_SAVIOR/PROGRAM.' + file);
  if (!B) { console.log(file + ' fehlt'); return; }
  const cells = Math.floor(len / 32);
  const COLS = 16, W = COLS * 8, H = Math.ceil(cells / COLS) * 8;
  const rs = Math.ceil(W * 3 / 4) * 4;
  const bmp = Buffer.alloc(54 + rs * H);
  bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * H, 2); bmp.writeUInt32LE(54, 10);
  bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
  bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * H, 34);
  for (let c = 0; c < cells; c++) {
    const gx = (c % COLS) * 8, gy = Math.floor(c / COLS) * 8;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const by = B[base + c * 32 + y * 4 + (x >> 1)] || 0;
      const n = ((x & 1) ? (by & 0xF) : (by >> 4)) & 0xF;
      const v = n === 0 ? 255 : Math.round(30 + n * 9);
      const o = 54 + (H - 1 - (gy + y)) * rs + (gx + x) * 3;
      bmp[o] = v; bmp[o + 1] = v; bmp[o + 2] = v;
    }
  }
  fs.writeFileSync('_work/' + name + '.bmp', bmp);
  console.log(name + ': ' + file + '@' + base + ', ' + cells + ' Zellen (' + W + 'x' + H + ')');
}
view('cand023', '023', 1083, 7109);
view('cand033', '033', 1344, 6848);
view('cand073', '073', 2045, 6147);
