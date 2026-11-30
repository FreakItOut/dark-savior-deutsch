// r188b.js — Byte-genauer Round-Trip mit korrigierter Speicherkarte
const fs = require('fs');
const { loadDisc, makeCodec } = require('./codec.js');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];
let total = 0, same = 0, diff = 0, err = 0, lenDiff = 0;
const ex = [];
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  for (const e of k.entries(B)) {
    total++;
    const orig = B.slice(e.off, e.off + e.len);
    const d = k.decode(0x2B9000 + e.off, e.len * 8);
    const enc = k.encode(d.out);
    if (enc.err) { err++; if (ex.length < 8) ex.push(f + '#' + e.idx + ' ' + enc.err); continue; }
    const buf = Buffer.from(enc.out);
    // Vergleich inkl. Padding: Laengen checken
    if (buf.length !== orig.length) { lenDiff++; if (ex.length < 8) ex.push(f + '#' + e.idx + ' Laenge orig=' + orig.length + ' neu=' + buf.length); }
    let eq = buf.length === orig.length;
    if (eq) for (let i = 0; i < orig.length; i++) if (buf[i] !== orig[i]) { eq = false; break; }
    if (eq) same++; else { diff++; if (ex.length < 8) ex.push(f + '#' + e.idx + ' orig=' + orig.toString('hex').slice(0, 24) + ' neu=' + buf.toString('hex').slice(0, 24)); }
  }
}
console.log('Round-Trip (alle ' + total + '): byte-identisch=' + same + '  abweichend=' + diff + '  Laengenfehler=' + lenDiff + '  Fehler=' + err);
for (const x of ex) console.log('   ' + x);
