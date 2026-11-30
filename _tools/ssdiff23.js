// ssdiff23.js — Das Diff State-2 vs State-3: die geaenderten Regionen
const fs = require('fs');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');

// Die Bloecke
const u32 = o => ssA.readUInt32LE(o);
const blocks = [];
let off = 20;
while (off + 12 <= ssA.length) {
  const tag = ssA.slice(off, off + 4).toString('latin1');
  const size = u32(off + 8);
  if (size === 0 || size > 0x900000 || off + 12 + size > ssA.length) break;
  blocks.push({ tag, data: off + 12, size });
  off += 12 + size;
}

// Das Diff pro Block (die 256-B-Fenster)
console.log('=== Das Diff State-2 vs State-3 (die Bloecke mit den Aenderungen) ===');
for (const b of blocks) {
  const d = ssB.slice(b.data, b.data + b.size);
  const a = ssA.slice(b.data, b.data + b.size);
  let changes = 0;
  for (let k = 0; k < b.size; k++) if (a[k] !== d[k]) changes++;
  if (changes > 0) {
    console.log('\n' + b.tag + ': ' + changes + ' veraenderte Bytes');
    // Die Sub-Regionen (die 64-B-Fenster mit >= 4 Aenderungen)
    let cur = null;
    for (let w = 0; w + 64 <= b.size; w += 64) {
      let dc = 0;
      for (let k = w; k < w + 64; k++) if (a[k] !== d[k]) dc++;
      const on = dc >= 4;
      if (on && !cur) cur = { st: w, en: w + 64 };
      else if (on && cur) cur.en = w + 64;
      else if (!on && cur) { if (cur.en - cur.st >= 64) console.log('  +0x' + cur.st.toString(16) + '..0x' + cur.en.toString(16) + ' (' + (cur.en - cur.st) + ' B)'); cur = null; }
    }
    if (cur) console.log('  +0x' + cur.st.toString(16) + '..0x' + cur.en.toString(16));
  }
}
