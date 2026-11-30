// ssdiff000.js — DER GOLDENE DIFF: _000 (anderer Dialog!) vs _002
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
  const V2 = blocks.find(b => b.tag === 'VDP2');
  const O = blocks.find(b => b.tag === 'OTHR');
  return { ss, V1VRAM: V1.data + 0x34, VRAM: V2.data + 0x124, WH: O.data + 0x10000, WL: O.data + 0x110000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
function diff(name, oa, ob, len) {
  console.log('\n=== ' + name + ' (_000 vs _002) ===');
  const runs = [];
  let s = -1;
  for (let k = 0; k < len; k++) {
    if (A.ss[oa + k] !== B.ss[ob + k]) { if (s < 0) s = k; }
    else if (s >= 0) { runs.push([s, k - 1]); s = -1; }
  }
  if (s >= 0) runs.push([s, len - 1]);
  const merged = [];
  for (const [a, b] of runs) {
    if (merged.length && a - merged[merged.length - 1][1] <= 0x40) merged[merged.length - 1][1] = b;
    else merged.push([a, b]);
  }
  let tot = 0; for (const [a, b] of runs) tot += b - a + 1;
  console.log('Geaendert: ' + tot + ' B, ' + merged.length + ' Regionen');
  merged.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
  for (const [a, b] of merged.slice(0, 12)) {
    let h = '';
    for (let k = a; k <= Math.min(b, a + 24); k++) h += B.ss[ob + k].toString(16).padStart(2, '0') + ' ';
    console.log('  0x' + a.toString(16) + '-0x' + b.toString(16) + ' (' + (b - a + 1) + ' B) _002: ' + h);
  }
}
diff('VDP2-VRAM', A.VRAM, B.VRAM, 0x80000);
diff('VDP1-VRAM', A.V1VRAM, B.V1VRAM, 0x80000);
diff('WRAM-H', A.WH, B.WH, 0x100000);
diff('WRAM-L', A.WL, B.WL, 0x100000);
