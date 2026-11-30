// sslive.js — Die Live-CPU-Analyse: die MSH2-Register + die String-Anker
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const u32 = o => ss.readUInt32LE(o);

// Der MSH2-Block: @0x7e199 tag, size 0x2abe, data @0x7e1a5
const MSH2 = 0x7e1a5;
console.log('=== Der MSH2-Block (die ersten 0x60 B): ===');
for (let o = MSH2; o < MSH2 + 0x60; o += 16) {
  let h = '';
  for (let k = o; k < o + 16; k++) h += ss[k].toString(16).padStart(2, '0') + ' ';
  console.log('  +' + (o - MSH2).toString(16).padStart(3) + ': ' + h);
}
// Die yabause SH2-State-Struktur: typisch = [u32 PC?][R0-R15...]
// Wir lesen die ersten 24 u32 als Kandidaten
console.log('\nDie u32-Interpretation (die Kandidaten für R0-R15/PC):');
for (let k = 0; k < 24; k++) {
  const v = u32(MSH2 + k * 4);
  console.log('  +' + (k * 4).toString(16).padStart(3) + ': 0x' + v.toString(16).padStart(8, '0') + (v >= 0x06000000 && v < 0x06200000 ? '  ← WRAM-H!' : v >= 0x00200000 && v < 0x00400000 ? '  ← WRAM-L!' : ''));
}

// Die String-Anker über den ganzen State (die Programm-Regionen finden!)
console.log('\n=== Die String-Anker im ganzen State: ===');
for (const frag of ['Climax', 'CLIMAX', 'SEGA SEGASATURN', 'D_SAVIOR', 'SATURN', 'Ver1', 'VER1', 'SEGASATURN', 'SEGA']) {
  const pat = Buffer.from(frag, 'latin1');
  const hits = [];
  for (let i = 0; i + pat.length <= ss.length && hits.length < 8; i++) {
    let ok = true;
    for (let k = 0; k < pat.length; k++) if (ss[i + k] !== pat[k]) { ok = false; break; }
    if (ok) hits.push(i);
  }
  if (hits.length) console.log('  "' + frag + '": ' + hits.map(h => '0x' + h.toString(16)).join(', '));
}

// Die Blockzuordnung der Treffer
function whereIs(off) {
  const blocks = [
    ['CART', 0x14, 0x1c, 4], ['CS2 ', 0x24, 0x30, 0x7e169], ['MSH2', 0x7e199, 0x7e1a5, 0x2abe],
    ['SSH2', 0x80c63, 0x80c6f, 0x2abf], ['SCSP', 0x8372e, 0x8373a, 0x83758],
    ['SCU ', 0x106e92, 0x106e9e, 0xa80], ['SMPC', 0x10791e, 0x10792a, 0x260],
    ['VDP1', 0x107b8a, 0x107b96, 0xc0034], ['VDP2', 0x1c7bca, 0x1c7bd6, 0x81124],
    ['RACH', 0x248cfa, 0x248d06, 8], ['OTHR', 0x248d0e, 0x248d1a, 0x73802c],
  ];
  for (const [tag, hdr, data, size] of blocks) {
    if (off >= data && off < data + size) return tag + '+0x' + (off - data).toString(16);
  }
  return '?';
}
console.log('\nDie Blockzuordnung der "Climax"-Treffer:');
const pat2 = Buffer.from('Climax', 'latin1');
for (let i = 0; i + pat2.length <= ss.length; i++) {
  let ok = true;
  for (let k = 0; k < pat2.length; k++) if (ss[i + k] !== pat2[k]) { ok = false; break; }
  if (ok) {
    console.log('  0x' + i.toString(16) + ' = ' + whereIs(i));
    const ctx = ss.slice(i, Math.min(i + 60, ss.length));
    let a = '';
    for (const c of ctx) a += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.';
    console.log('    "' + a + '"');
  }
}
