// sstextdiff.js — _001 vs _002 (VERSCHIEDENE Dialoge!): die geaenderten = die TEXT-Regionen!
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
  const V2 = blocks.find(b => b.tag === 'VDP2');
  const V1 = blocks.find(b => b.tag === 'VDP1');
  const O = blocks.find(b => b.tag === 'OTHR');
  return {
    ss,
    VRAM: V2.data + 0x124, V1VRAM: V1.data + 0x32,
    WH: O.data + 0x10000, WL: O.data + 0x110000,
  };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');

function diff(name, oa, ob, len) {
  console.log('\n=== ' + name + ': _001 vs _002, die Top-Regionen ===');
  const runs = [];
  let start = -1;
  for (let k = 0; k < len; k++) {
    const d = A.ss[oa + k] !== B.ss[ob + k];
    if (d) { if (start < 0) start = k; }
    else if (start >= 0) { runs.push([start, k - 1]); start = -1; }
  }
  if (start >= 0) runs.push([start, len - 1]);
  const merged = [];
  for (const [s, e] of runs) {
    if (merged.length && s - merged[merged.length - 1][1] <= 0x80) merged[merged.length - 1][1] = e;
    else merged.push([s, e]);
  }
  merged.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
  console.log('Die geaenderten B: ' + runs.length + ' -> ' + merged.length + ' Regionen');
  for (const [s, e] of merged.slice(0, 22)) console.log('  0x' + s.toString(16) + '-0x' + e.toString(16) + ' (' + (e - s + 1) + ' B)');
}
diff('VDP2-VRAM', A.VRAM, B.VRAM, 0x80000);
diff('VDP1-VRAM', A.V1VRAM, B.V1VRAM, 0x80000);
diff('WRAM-H', A.WH, B.WH, 0x100000);
diff('WRAM-L', A.WL, B.WL, 0x100000);
