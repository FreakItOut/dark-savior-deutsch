// ssdiffline.js — Das Byte-Diff der Puffer-Regionen: die geaenderten = der Text
const fs = require('fs');
const ss0 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const ss1 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;

// Die Regionen 0xD0000-0xE0000 byte-weise diffen
console.log('=== Die veraenderten Byte-Bereiche @WRAM-L 0xD0000-0xE0000 ===');
let cur = null;
const regions = [];
for (let off = 0xD0000; off < 0xE0000; off++) {
  const changed = ss0[WRAML + off] !== ss1[WRAML + off];
  if (changed && !cur) cur = { st: off, en: off + 1 };
  else if (changed && cur) cur.en = off + 1;
  else if (!changed && cur) { regions.push(cur); cur = null; }
}
if (cur) regions.push(cur);
console.log('Die Bereiche: ' + regions.length);
for (const r of regions) {
  console.log('  +0x' + r.st.toString(16) + '..0x' + r.en.toString(16) + ' (' + (r.en - r.st) + ' B)');
}
