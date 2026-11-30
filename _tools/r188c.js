// r188c.js — Ist 0x83 ein Terminator? Padding-Analyse
const fs = require('fs');
const { loadDisc, makeCodec, raw } = require('./codec.js');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];
let entries = 0, one83 = 0, multi83 = 0, no83 = 0;
let padZero = 0, padNonZero = 0;
const padEx = [];
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  for (const e of k.entries(B)) {
    entries++;
    const d = k.decode(0x2B9000 + e.off, e.len * 8);
    const n83 = d.out.filter(c => c === 0x83).length;
    if (n83 === 1) one83++; else if (n83 > 1) multi83++; else no83++;
    // Position der ersten 0x83 in Bits bestimmen
    // -> separat nochmal decodieren und Bits zaehlen
    const first = d.out.indexOf(0x83);
    if (first >= 0) {
      // Restbits pruefen: alle Bits nach dem Ende des Bitstroms muessen 0 sein
      // Dazu: Bitlaenge bis einschliesslich 0x83 exakt nachrechnen
      const enc = k.encode(d.out.slice(0, first + 1));
      if (!enc.err) {
        const bits = enc.out.length * 8; // grob: gepackt
        // eigentliche Bitlaenge: bis zum letzten 1-Bit im letzten Byte
        let bl = enc.out.length * 8;
        const last = enc.out[enc.out.length - 1];
        if (last === 0) bl -= 8;
        // Padding im Original: Bytes ab ceil(bitlen/8)
        const origBytes = B.slice(e.off, e.off + e.len);
        let allZero = true;
        for (let i = enc.out.length; i < origBytes.length; i++) if (origBytes[i] !== 0) allZero = false;
        // Genauer: Byte an der Grenze
        if (allZero) padZero++; else { padNonZero++; if (padEx.length < 6) padEx.push(f + '#' + e.idx + ' len=' + e.len + ' enc=' + enc.out.length + ' ' + origBytes.toString('hex')); }
      }
    } else if (no83 < 4) {
      // nichts
    }
  }
}
console.log('Eintraege: ' + entries + '  genau ein 0x83: ' + one83 + '  mehrere: ' + multi83 + '  keins: ' + no83);
console.log('Padding nach Encoder-Ende null: ' + padZero + '  nicht null: ' + padNonZero);
for (const x of padEx) console.log('   ' + x);
