// r713a.js — 10-Bit-kodierte Namen ("Warrior"/"Bracelet") bitweise in der Disc suchen
const fs = require('fs');
function bitsFor(s) {
  const bits = [];
  for (const ch of s) {
    const c = ch.charCodeAt(0);
    for (let b = 9; b >= 0; b--) bits.push((c >> b) & 1);
  }
  return bits;
}
// Bitmuster -> Bytes fuer Offset 0..7
function patterns(s) {
  const bits = bitsFor(s);
  const out = [];
  for (let off = 0; off < 8; off++) {
    const bytes = [];
    let acc = 0, n = 0;
    // Vorlauf-Bits auffuellen
    for (let i = 0; i < off; i++) { acc = (acc << 1); n++; if (n === 8) { bytes.push(acc & 255); acc = 0; n = 0; } }
    for (const b of bits) { acc = (acc << 1) | b; n++; if (n === 8) { bytes.push(acc & 255); acc = 0; n = 0; } }
    if (n) { bytes.push((acc << (8 - n)) & 255); }
    out.push([off, Buffer.from(bytes)]);
  }
  return out;
}
const raw = fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin');
for (const w of ['Warrior', 'Bracelet', "Warrior's", 'Garian']) {
  for (const [off, pat] of patterns(w)) {
    let i = -1;
    const hits = [];
    while ((i = raw.indexOf(pat, i + 1)) >= 0) { hits.push(i); if (hits.length > 5) break; }
    if (hits.length) console.log('"' + w + '" bitoff ' + off + ': ' + hits.slice(0, 5).map((x) => '0x' + x.toString(16)).join(', '));
  }
}
console.log('fertig');
