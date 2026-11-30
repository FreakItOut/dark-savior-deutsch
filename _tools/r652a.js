// r652a.js — Zweite LZSS-Gruppe (0x2DA20/0x2DA48) dekomprimieren und nach Text suchen
const fs = require('fs');
const d = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
function lzss(buf, off, len) {
  let src = off, remain = len;
  const ring = Buffer.alloc(4096);
  let pos = 0x0fee, bits = 0;
  const out = [];
  const nb = () => (remain > 0 ? (remain--, buf[src++]) : -1);
  const put = (b) => { ring[pos & 0xfff] = b; pos = (pos + 1) & 0xfff; out.push(b); };
  for (;;) {
    bits >>= 1;
    if ((bits & 0x100) === 0) { const b = nb(); if (b < 0) break; bits = 0xff00 | b; }
    if (bits & 1) { const b = nb(); if (b < 0) break; put(b); }
    else {
      const b1 = nb(), b2 = nb();
      if (b1 < 0 || b2 < 0) break;
      const mp = ((b2 & 0xf0) << 4) | b1, ml = (b2 & 0x0f) + 2;
      for (let i = 0; i < ml; i++) put(ring[(mp + i) & 0xfff]);
    }
    if (out.length > 300000) break;
  }
  return Buffer.from(out);
}
const tables = [['0x2DA20', 0x2da20, 5], ['0x2DA48', 0x2da48, 7]];
const words = ['blue', 'rose', 'mysterious', 'bloom', 'lavian', 'garian', 'attack', 'defense', 'speed', 'sword', 'bracelet'];
for (const [tag, off, n] of tables) {
  console.log('\n=== Tabelle ' + tag);
  for (let i = 0; i < n; i++) {
    const ram = d.readUInt32BE(off + i * 4);
    const fo = ram - BASE;
    if (fo < 0 || fo + 2 > d.length) { console.log('  [' + i + '] 0x' + ram.toString(16) + ' ?'); continue; }
    // Kopf 4 B, dann u16 Laenge
    const len1 = d.readUInt16BE(fo);
    const len2 = d.readUInt16BE(fo + 4);
    let best = null;
    for (const [lo, ln] of [[fo + 2, len1], [fo + 6, len2]]) {
      if (ln < 8 || ln > 20000) continue;
      const out = lzss(d, lo, ln);
      if (!best || out.length > best.out.length) best = { out, ln, lo };
    }
    if (!best) { console.log('  [' + i + '] unklar'); continue; }
    const s = best.out.toString('latin1');
    const low = s.toLowerCase();
    const hits = words.filter((w) => low.includes(w));
    let sample = '';
    const m = s.match(/[ -~]{12,}/);
    if (m) sample = m[0].slice(0, 60);
    console.log('  [' + i + '] 0x' + ram.toString(16) + '  kompr=' + best.ln + ' -> ' + best.out.length + (hits.length ? '  TEXT: ' + hits.join(',') : '') + (sample ? '   "' + sample + '"' : ''));
  }
}
