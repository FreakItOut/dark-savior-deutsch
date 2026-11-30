// r518a.js — Glyph-Atlas statisch suchen (Runs von 32-Byte-Bloecken mit Tintenanteil 5-55%)
const fs = require('fs');
const zlib = require('zlib');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const files = ['0BOOT.BIN', 'D_SAVIOR/PROGRAM.004', 'D_SAVIOR/PROGRAM.003', 'D_SAVIOR/PROGRAM.005', 'D_SAVIOR/PROGRAM.007', 'D_SAVIOR/PROGRAM.512'];
const cands = [];
for (const name of files) {
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  let run = 0, start = 0;
  for (let p = 0; p + 32 <= d.length; p += 32) {
    let bits = 0;
    for (let k = 0; k < 32; k++) bits += d[p + k].toString(2).split('1').length - 1;
    const frac = bits / 256;
    const ok = frac >= 0.05 && frac <= 0.55;
    if (ok) { if (run === 0) start = p; run++; }
    else { if (run >= 60) cands.push([name, start, run, d]); run = 0; }
  }
  if (run >= 60) cands.push([name, start, run, d]);
}
console.log('Kandidaten (>=60 Bloecke): ' + cands.length);
for (const [name, s, n] of cands.slice(0, 12)) console.log('  ' + name + ' @0x' + s.toString(16) + '  ' + n + ' Bloecke (' + (n * 32) + ' B)');
if (!cands.length) process.exit(0);
// ersten Kandidaten rendern
const [name, s, n, d] = cands[0];
function pngGray(path, w, h, get) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = get(x, y) & 255; }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const tab = new Int32Array(256);
  for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[i] = c; }
  const crc = (buf) => { let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, x) => { const l = Buffer.alloc(4); l.writeUInt32BE(x.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), x]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
}
const perRow = 16, scale = 2, cw = 16 * scale + 1, ch = 16 * scale + 1;
pngGray('_work/atlas_' + name.replace(/[\/\.]/g, '_') + '.png', perRow * cw, Math.ceil(Math.min(n, 256) / perRow) * ch, (x, y) => {
  const tx = Math.floor(x / cw), ty = Math.floor(y / ch), t = ty * perRow + tx;
  const lx = Math.floor((x % cw) / scale), ly = Math.floor((y % ch) / scale);
  if (lx >= 16 || ly >= 16) return 60;
  const byte = d[s + t * 32 + ly * 2 + (lx >> 3)];
  return ((byte >> (7 - (lx & 7))) & 1) ? 255 : 0;
});
console.log('gerendert: _work/atlas_' + name.replace(/[\/\.]/g, '_') + '.png');
