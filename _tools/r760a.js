// r760a.js — Menu-Schrift im State als 4bpp/8bpp-Expansion suchen (Kandidaten-Glyphen)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
const boot = fs.readFileSync('_work/0BOOT_eu.bin');
const p4 = fs.readFileSync('_work/buch_PROGRAM004.bin');
function bits1(buf, o, w, h) {
  const rows = [];
  for (let y = 0; y < h; y++) { const r = []; for (let x = 0; x < w; x++) r.push((buf[o + ((y * w + x) >> 3)] >> (7 - ((y * w + x) & 7))) & 1); rows.push(r); }
  return rows;
}
// 4bpp: 2 Pixel/Byte, links high nibble; 8bpp: 1 Pixel/Byte
function expand(rows, w, bpp, val) {
  const out = [];
  if (bpp === 4) {
    for (const r of rows) {
      for (let x = 0; x < w; x += 2) out.push(((r[x] ? val : 0) << 4) | (r[x + 1] ? val : 0));
    }
  } else {
    for (const r of rows) for (let x = 0; x < w; x++) out.push(r[x] ? val : 0);
  }
  return Buffer.from(out);
}
const cands = [];
// 0BOOT 8x16 'S' (0x53), 'L', 'a', 't'
for (const [c, tag] of [[0x53, 'S'], [0x4c, 'L'], [0x61, 'a'], [0x74, 't']]) {
  const o = 0x28b8 + (c - 0x21) * 16;
  const rows = bits1(boot, o, 8, 16);
  for (const bpp of [4, 8]) for (const val of [1, 15, 0x0f]) cands.push({ tag: 'boot8x16-' + tag + '-' + bpp + 'bpp-' + val, b: expand(rows, 8, bpp, val) });
}
// PROGRAM.004 8x12 'S'(0x53), 'L'
for (const [c, tag] of [[0x53, 'S'], [0x4c, 'L']]) {
  const o = 0x15774 + (c - 0x21) * 12;
  const rows = bits1(p4, o, 8, 12);
  for (const bpp of [4, 8]) for (const val of [1, 15, 0x0f]) cands.push({ tag: 'p4-8x12-' + tag + '-' + bpp + 'bpp-' + val, b: expand(rows, 8, bpp, val) });
}
for (const c of cands) {
  let p = 0, n = 0, first = -1;
  while ((p = ss.indexOf(c.b, p)) >= 0) { if (first < 0) first = p; n++; p++; }
  if (n) console.log(c.tag + ' len=' + c.b.length + '  x' + n + ' @0x' + first.toString(16));
}
