// ssdiffscan.js — Der KOMPLETTE Diff-Scan: alle RAMs von _002 vs _003, die geänderten Regionen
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
    blocks.push({ tag, data: off + 12, size });
    off += 12 + size;
  }
  return { ss, blocks };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
console.log('A: ' + A.blocks.map(b => b.tag + '(+' + b.data.toString(16) + ',0x' + b.size.toString(16) + ')').join(' '));
const gA = (tag) => A.blocks.find(b => b.tag === tag);
const gB = (tag) => B.blocks.find(b => b.tag === tag);
const V2A = gA('VDP2').data, V2B = gB('VDP2').data;
const O1A = gA('OTHR').data, O1B = gB('OTHR').data;
const V1A = gA('VDP1').data, V1B = gB('VDP1').data;

const regions = [
  ['VDP2-VRAM', V2A + 0x124, V2B + 0x124, 0x80000],
  ['CRAM     ', V2A + 0x81224, V2B + 0x81224, 0x1000],
  ['WRAM-H   ', O1A + 0x10000, O1B + 0x10000, 0x100000],
  ['WRAM-L   ', O1A + 0x110000, O1B + 0x110000, 0x100000],
  ['VDP1-VRAM', V1A + 0x32, V1B + 0x32, 0x80000],
  ['VDP1-FB  ', V1A + 0x80032, V1B + 0x80032, 0x40000],
];

for (const [name, oa, ob, len] of regions) {
  console.log('\n=== ' + name + ': die geänderten Regionen ===');
  let runs = [], start = -1, count = 0, total = 0;
  for (let k = 0; k < len; k++) {
    const d = A.ss[oa + k] !== B.ss[ob + k];
    if (d) { total++; if (start < 0) start = k; count++; }
    else if (start >= 0) { runs.push([start, k - 1]); start = -1; count = 0; }
  }
  if (start >= 0) runs.push([start, len - 1]);
  console.log('Geändert: ' + total + ' B in ' + runs.length + ' Läufen');
  // Die Läufe zusammenfassen (Abstand <= 0x40 = ein Lauf) und die Top-20 anzeigen
  const merged = [];
  for (const [s, e] of runs) {
    if (merged.length && s - merged[merged.length - 1][1] <= 0x40) merged[merged.length - 1][1] = e;
    else merged.push([s, e]);
  }
  merged.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
  for (const [s, e] of merged.slice(0, 20)) console.log('  0x' + s.toString(16) + '-0x' + e.toString(16) + ' (' + (e - s + 1) + ' B)');
}
