// r164b.js — 132-Kontext-Zeigertabelle finden (Zeiger in einen gemeinsamen Bereich)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const SZ = p4.length;
console.log('program.004: ' + SZ + ' B (0x' + SZ.toString(16) + ')');

function scan(width, n, minV, maxSpan, label) {
  const out = [];
  for (let o = 0; o + n * width <= SZ; o += 2) {
    let lo = 1e9, hi = -1, ok = true, zeros = 0;
    for (let i = 0; i < n; i++) {
      const v = width === 2 ? p4.readUInt16BE(o + i * 2) : p4.readUInt32BE(o + i * 4);
      if (v === 0) { zeros++; continue; }
      if (v < minV || v >= SZ) { ok = false; break; }
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    if (ok && hi - lo <= maxSpan) out.push({ o, lo, hi, zeros });
  }
  // nur die mit den meisten Nicht-Null-Eintraegen
  out.sort((a, b) => a.zeros - b.zeros);
  console.log('  ' + label + ': ' + out.length + ' Treffer');
  for (const c of out.slice(0, 8)) {
    console.log('    @0x' + c.o.toString(16) + ': Bereich 0x' + c.lo.toString(16) + '..0x' + c.hi.toString(16) +
      ' (Spanne 0x' + (c.hi - c.lo).toString(16) + '), Null-Eintraege=' + c.zeros);
  }
  return out;
}
scan(4, 132, 0x1000, 0x20000, '132 x u32 in 128-K-Fenster');
scan(2, 132, 0x200, 0x2000, '132 x u16 in 8-K-Fenster');
scan(2, 132, 0x100, 0x1000, '132 x u16 in 4-K-Fenster');

// Zusatz: gibt es im Datenbereich ueberhaupt einen grossen Knoten-/Tabellenblock?
// Suche Regionen mit vielen 16-Bit-Werten, die als kleine Indizes taugen
console.log('');
console.log('=== 16-Bit-Werte pro 4K-Block: Anteil < 0x800 (Knoten-Indizes?) ===');
for (let s = 0; s + 0x1000 <= SZ; s += 0x1000) {
  let small = 0, tot = 0;
  for (let o = s; o + 1 < s + 0x1000; o += 2) { tot++; if (p4.readUInt16BE(o) < 0x800) small++; }
  const r = small / tot;
  if (r > 0.85) console.log('  @0x' + s.toString(16) + ': ' + (100 * r).toFixed(1) + '%');
}
