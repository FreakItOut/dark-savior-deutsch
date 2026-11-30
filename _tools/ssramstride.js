// ssramstride.js — Der Dialog-Prefix in den State-RAMs: Strides 1-4, alle Alignments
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
  const O = blocks.find(b => b.tag === 'OTHR');
  const C2 = blocks.find(b => b.tag.startsWith('CS2'));
  return { ss, WH: O.data + 0x10000, WL: O.data + 0x110000, CS2: C2.data, C2LEN: C2.size };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const typed = 'Though.....the rumor has it....that one of the team membe';
const n = typed.length;
// Die Gleichheits-Paare
const eq = [], ne = [];
for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) (typed[i] === typed[j] ? eq : ne).push([i, j]);
// Der Vor-Filter: die 5 Dots (Pos 6-10)
function scan(name, base, len) {
  let best = 0;
  for (let stride = 1; stride <= 8; stride++) {
    for (let off = 0; off < stride; off++) {
      let hits = 0, first = -1;
      for (let s = off; s + stride * n <= len; s++) {
        // Vor-Filter: [6]==[7]==[8] (die Dot-Gruppe)
        if (A.ss[base + s + stride * 6] !== A.ss[base + s + stride * 7]) continue;
        if (A.ss[base + s + stride * 7] !== A.ss[base + s + stride * 8]) continue;
        let ok = true;
        for (const [i, j] of eq) if (A.ss[base + s + stride * i] !== A.ss[base + s + stride * j]) { ok = false; break; }
        if (ok) for (const [i, j] of ne) if (A.ss[base + s + stride * i] === A.ss[base + s + stride * j]) { ok = false; break; }
        if (ok) { hits++; if (first < 0) first = s + base; }
      }
      if (hits) console.log(name + ' stride' + stride + '/off' + off + ': ' + hits + ' @file0x' + first.toString(16));
    }
  }
}
scan('WRAM-H', A.WH, 0x100000);
scan('WRAM-L', A.WL, 0x100000);
scan('CS2', A.CS2, A.C2LEN);
console.log('Fertig.');
