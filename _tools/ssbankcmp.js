// ssbankcmp.js — Die Font-Baenke roh: 506@150788, 056@237408, 055@0-Scan
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
function raw(name, file, base, W, H) {
  const F = eu.readFile('D_SAVIOR/PROGRAM.' + file);
  if (!F) { console.log(file + ' fehlt'); return; }
  const bpr = W >> 1;
  const rs = Math.ceil(W * 3 / 4) * 4;
  const bmp = Buffer.alloc(54 + rs * H);
  bmp.write('BM', 0); bmp.writeUInt32LE(54 + rs * H, 2); bmp.writeUInt32LE(54, 10);
  bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(W, 18); bmp.writeInt32LE(H, 22);
  bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.writeUInt32LE(rs * H, 34);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o2 = base + y * bpr + (x >> 1);
    const b = o2 < F.length ? F[o2] : 0;
    const n = ((x & 1) ? (b >> 4) : (b & 0xF)) & 0xF;
    const v = n === 0xF ? 255 : Math.round(255 * n / 0xF);
    const o = 54 + (H - 1 - y) * rs + x * 3;
    bmp[o] = v; bmp[o + 1] = v; bmp[o + 2] = v;
  }
  fs.writeFileSync('_work/' + name + '.bmp', bmp);
  console.log(name + '.bmp (' + W + 'x' + H + ', ' + file + '@' + base + ')');
}
raw('bank506', '506', 150788, 128, 136);
raw('bank056', '056', 237408, 128, 136);
raw('bank055', '055', 0, 128, 136);
