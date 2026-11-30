// r277a.js — VDP1/VDP2 nach der Zeichenkette "Blue Rose" als Kachel-/Codefolge absuchen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_005.yss');
let off = 0x14, blocks = {};
for (let i = 0; i < 40 && off + 12 <= ss.length; i++) {
  const id = ss.slice(off, off + 4).toString('latin1');
  const size = ss.readUInt32LE(off + 8);
  if (!/^[ -~]{4}$/.test(id) || size > ss.length) break;
  blocks[id] = ss.slice(off + 12, off + 12 + size);
  off += 12 + size;
}
console.log('Blöcke: ' + Object.keys(blocks).join(', '));
const text = 'Blue Rose';
const chars = [...text].map(c => c.charCodeAt(0));

function scanSeq(buf, step, getter, name) {
  const hits = [];
  for (let base = 0; base + chars.length * step < buf.length; base++) {
    let ok = true;
    for (let i = 0; i < chars.length; i++) {
      if (getter(buf, base + i * step) !== chars[i]) { ok = false; break; }
    }
    if (ok) hits.push(base);
  }
  if (hits.length) console.log('  ' + name + ': ' + hits.slice(0, 6).map(x => '0x' + x.toString(16)).join(', ') + (hits.length > 6 ? ' …' : ''));
  return hits.length;
}
for (const [id, buf] of Object.entries(blocks)) {
  if (buf.length < 1000) continue;
  console.log('== ' + id + ' (' + buf.length + ')');
  // 8-Bit
  let n = 0;
  n += scanSeq(buf, 1, (b, o) => b[o], '8-Bit');
  // 16-Bit BE/LE, niedriges Byte = Zeichen, hohes Byte variabel
  n += scanSeq(buf, 2, (b, o) => b[o + 1], '16-Bit LE-low');
  n += scanSeq(buf, 2, (b, o) => b[o], '16-Bit BE-high');
  // 16-Bit mit Kachel-Offset 0x100/0x200 im niedrigen Byte?
  for (const off2 of [0x100, 0x200, 0x400, 0x800]) {
    n += scanSeq(buf, 2, (b, o) => (b[o + 1] - off2) & 0xFF, '16BitLE-' + off2.toString(16));
  }
}
