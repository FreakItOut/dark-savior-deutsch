// sspattern.js — Die Textzeilen per Gleichheits-Pattern in den RAMs finden (encoding-unabhaengig!)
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
  return { ss, WH: O.data + 0x10000, WL: O.data + 0x110000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');

// Die Patterns: [die Zeichen, die Gleichheit ist]
const LINES = [
  'responsible for the killing.',
  'that one of the team members is',
  'the rumor has it....',
];
for (const line of LINES) {
  const n = line.length;
  console.log('\n=== "' + line + '" (' + n + ') ===');
  for (const [name, base] of [['WRAM-H', A.WH], ['WRAM-L', A.WL]]) {
    const hits = [];
    for (let s = 0; s + n <= 0x100000; s++) {
      let ok = true;
      for (let i = 0; i < n && ok; i++) {
        for (let j = i + 1; j < n; j++) {
          const same = line[i] === line[j];
          const eq = A.ss[base + s + i] === A.ss[base + s + j];
          if (same !== eq) { ok = false; break; }
        }
      }
      if (ok) hits.push(s);
    }
    console.log(name + ': ' + hits.length + ' Treffer' + (hits.length ? ': ' + hits.slice(0, 8).map(h => '0x' + h.toString(16)).join(' ') : ''));
  }
}
