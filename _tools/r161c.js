// r161c.js — Alle Code-Referenzen auf die Typewriter-Struktur im WRAM-H-Code
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
const b = fs.readFileSync('_work/wramh.bin');
// mem16(o) = (b[o+1]<<8)|b[o]; mem32 = (mem16(o)<<16)|mem16(o+2)
const m16 = o => ((b[o + 1] << 8) | b[o]) >>> 0;
const m32 = o => (((m16(o) << 16) | m16(o + 2)) >>> 0);
function dumpBytes(v) { // u32 -> dump-Bytefolge
  return Buffer.from([(v >>> 24) & 255, (v >>> 16) & 255, 0, 0].map(x => x)); // Platzhalter
}
function pat32(v) { // dump = bswap16 je Wort
  const hi = (v >>> 16) & 0xFFFF, lo = v & 0xFFFF;
  const sw = x => ((x & 0xFF) << 8) | ((x >> 8) & 0xFF);
  const h = sw(hi), l = sw(lo);
  return Buffer.from([(h >> 8) & 255, h & 255, (l >> 8) & 255, l & 255]);
}
const targets = [
  [0x0600BF48, 'BF48'], [0x0600BF4F, 'BF4F'], [0x0600BF58, 'BF58'],
  [0x0600BF60, 'BF60'], [0x0600BF64, 'BF64'], [0x0600BF09, 'BF09'],
  [0x0600BF6C, 'BF6C'], [0x0600BFC4, 'BFC4'], [0x0600BF84, 'BF84'],
  [0x0600CA2A, 'CA2A'],
  [0x002D03E8, '2D03E8'], [0x002D03E0, '2D03E0'], [0x002D0000, '2D0000'],
  [0x002B9004, '2B9004'], [0x002BAFC4, '2BAFC4'],
];
for (const [v, nm] of targets) {
  const p = pat32(v);
  let idx = -1, c = 0;
  const hits = [];
  while ((idx = b.indexOf(p, idx + 1)) >= 0) { hits.push(idx); c++; }
  console.log(nm + ' (0x' + v.toString(16) + '): ' + c + ' Treffer' + (c ? ' @ ' + hits.map(h => '0x' + h.toString(16)).join(' ') : ''));
}
console.log('=== Disasm um alle BF48/BF4F/BF58/BFC4-Treffer ===');
for (const [v, nm] of [[0x0600BF48, 'BF48'], [0x0600BF4F, 'BF4F'], [0x0600BF58, 'BF58'], [0x0600BFC4, 'BFC4'], [0x0600CA2A, 'CA2A']]) {
  const p = pat32(v);
  let idx = -1;
  while ((idx = b.indexOf(p, idx + 1)) >= 0) {
    console.log('--- ' + nm + ' @0x' + idx.toString(16) + ' ---');
    const s = Math.max(0, idx - 0x30), e = idx + 0x40;
    for (let o = s; o < e; o += 2) {
      const w = m16(o);
      console.log('  0x' + o.toString(16).padStart(5, '0') + ': ' + w.toString(16).padStart(4, '0') + '  ' + disasm16(w, o, 0));
    }
  }
}
