// r162k.js — Bitbreiten-Test: entpackte Werte muessen in der 228-Code-Tabelle liegen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const f507 = EU.readFile('D_SAVIOR/PROGRAM.507');

// Codesatz aus 507+0x40 (Spalte 1 = Code, Spalte 2 = Glyphe)
const codeSet = new Set(), glyphSet = new Set();
for (let i = 0; i < 228; i++) {
  const a = f507.readUInt16BE(0x40 + i * 4), c = f507.readUInt16BE(0x42 + i * 4);
  codeSet.add(a); glyphSet.add(c);
}
console.log('Codesatz: ' + codeSet.size + ' Codes, max=0x' + Math.max(...codeSet).toString(16) +
  ' | Glyphensatz: ' + glyphSet.size + ', max=0x' + Math.max(...glyphSet).toString(16));

function unpack(b, s, n, bits, lsbFirst) {
  const out = [];
  let acc = 0, accBits = 0;
  for (let i = s; i < s + n; i++) {
    if (lsbFirst) { acc |= b[i] << accBits; } else { acc = ((acc << 8) | b[i]) >>> 0; }
    accBits += 8;
    while (accBits >= bits) {
      let v;
      if (lsbFirst) { v = acc & ((1 << bits) - 1); acc >>>= bits; }
      else { v = (acc >>> (accBits - bits)) & ((1 << bits) - 1); acc &= (1 << (accBits - bits)) - 1; }
      accBits -= bits; out.push(v);
    }
  }
  return out;
}
function membership(vals, set) {
  let h = 0; for (const v of vals) if (set.has(v)) h++;
  return h / vals.length;
}
const targets = [
  ['514', EU.readFile('D_SAVIOR/PROGRAM.514'), 0xAC, 0x8000],
  ['515', EU.readFile('D_SAVIOR/PROGRAM.515'), 0x7C, 0x8000],
  ['507', f507, 0x1FC4, 0x8000],
  ['508', EU.readFile('D_SAVIOR/PROGRAM.508'), 0x211A, 0x8000],
];
for (const [nm, b, s, n] of targets) {
  const avail = Math.min(n, b.length - s);
  console.log('=== PROGRAM.' + nm + ' (0x' + s.toString(16) + ', ' + avail + ' B) ===');
  const rows = [];
  for (let bits = 8; bits <= 16; bits++) {
    for (const lsb of [false, true]) {
      const vals = unpack(b, s, avail, bits, lsb);
      const m1 = membership(vals, codeSet), m2 = membership(vals, glyphSet);
      const base1 = codeSet.size / (1 << Math.min(bits, 16));
      rows.push({ bits, lsb, m1, m2, base1, n: vals.length });
    }
  }
  rows.sort((a, c) => Math.max(c.m1, c.m2) - Math.max(a.m1, a.m2));
  for (const r of rows.slice(0, 6)) {
    console.log('  bits=' + r.bits + ' ' + (r.lsb ? 'LSB' : 'MSB') + ': Code-Trefferquote=' + (100 * r.m1).toFixed(1) +
      '% Glyph=' + (100 * r.m2).toFixed(1) + '%  (Zufall ~' + (100 * r.base1).toFixed(2) + '%)  n=' + r.n);
  }
}
