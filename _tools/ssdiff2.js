// ssdiff2.js — Der saubere _002-vs-_003-Diff mit den Inhalten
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
  const O = blocks.find(b => b.tag === 'OTHR');
  return { ss, WH: O.data + 0x10000, WL: O.data + 0x110000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');

function diff(name, oa, ob) {
  console.log('\n=== ' + name + ': die geaenderten Runs ===');
  const runs = [];
  let s = -1;
  for (let k = 0; k < 0x100000; k++) {
    const d = A.ss[oa + k] !== B.ss[ob + k];
    if (d) { if (s < 0) s = k; }
    else if (s >= 0) { runs.push([s, k - 1]); s = -1; }
  }
  if (s >= 0) runs.push([s, 0xFFFFF]);
  const merged = [];
  for (const [a, b] of runs) {
    if (merged.length && a - merged[merged.length - 1][1] <= 0x20) merged[merged.length - 1][1] = b;
    else merged.push([a, b]);
  }
  console.log('Runs: ' + runs.length + ' -> ' + merged.length);
  for (const [a, b] of merged.slice(0, 20)) {
    if (b - a < 8) continue;
    let ha = '', as = '';
    for (let k = a; k <= Math.min(b, a + 40); k++) {
      ha += A.ss[oa + k].toString(16).padStart(2, '0') + ' ';
      as += (A.ss[oa + k] >= 32 && A.ss[oa + k] < 127) ? String.fromCharCode(A.ss[oa + k]) : '.';
    }
    console.log('0x' + a.toString(16) + '-0x' + b.toString(16) + ' (' + (b - a + 1) + ' B) A: ' + ha + ' ' + as);
  }
}
diff('WRAM-H', A.WH, B.WH);
diff('WRAM-L', A.WL, B.WL);
