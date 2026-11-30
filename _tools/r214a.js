// r214a.js — Bit-genaues Ende der Original-Eintraege vs. L*8
const { loadDisc, makeCodec } = require('./codec.js');
const D = loadDisc();
const TB = 0x2B75DC, BASE = 0x2B9000;
for (const f of ['507', '508']) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  const L = k.entries(B);
  // Decoder mit exakter Bitzaehlung bis einschliesslich 0x83
  const hist = new Map();
  let exact = 0, pad = 0, over = 0;
  const samples = [];
  for (const e of L) {
    const r = k.decode(BASE + e.off, e.len * 8);
    // 'used' ist die Bitposition direkt nach dem letzten Symbol
    if (r.used === e.len * 8) exact++;
    else if (r.used < e.len * 8) { pad++; const d = e.len * 8 - r.used; hist.set(d, (hist.get(d) || 0) + 1); if (samples.length < 5) samples.push('L=' + e.len + ' used=' + r.used + ' rest=' + d); }
    else over++;
  }
  console.log(f + ': exakt=' + exact + '  mit Restbits=' + pad + '  ueber=' + over);
  console.log('  Restbits-Verteilung: ' + [...hist].sort((a, b) => a[0] - b[0]).map(([d, n]) => d + 'bit:' + n).join(' '));
  for (const s of samples) console.log('  ' + s);
}
