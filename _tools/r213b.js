// r213b.js — ohne Budget weiterdekodieren (Original- und neue Baeume)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { loadDisc, makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const raw = s => s.map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join('');
const D = loadDisc();
const TR = makeFsm(fs.readFileSync('_work/diag_track1.bin'));
const B = TR.readFile('D_SAVIOR/PROGRAM.507');
const TB = 0x2B75DC, BASE = 0x2B9000;
function mk(p4) {
  const m8 = a => { if (a >= BASE && a < BASE + B.length) return B[a - BASE]; const o = a - 0x292000; return (o >= 0 && o < p4.length) ? p4[o] : 0; };
  return { m8, m16: a => (m8(a) << 8) | m8(a + 1) };
}
function decode(R, dataOff, budget) {
  let dp = dataOff, dk = 0x80, used = 0, ctx = 0x83;
  const out = [];
  for (let n = 0; n < 2000 && used < budget; n++) {
    const off = R.m16(TB + ctx * 2);
    if (!off) return { out, err: 'ctx', used };
    const ts = TB + off;
    let tp = ts, tk = 0x80, leaf = 0, sym = -1, guard = 0;
    for (;;) {
      if (guard++ > 4000) return { out, err: 'loop', used };
      const t = (R.m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
      if (t === 1) { sym = R.m8(ts - 1 - leaf) & 0xFF; break; }
      const d = (R.m8(dp) & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
      if (++used > budget) return { out, err: 'budget', used };
      if (d === 0) continue;
      let bal = 1;
      while (bal > 0) {
        const b2 = (R.m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (b2 === 0) bal++; else { bal--; leaf++; }
      }
    }
    if (sym < 0) return { out, err: 'sym', used };
    out.push(sym);
    ctx = sym === 0x83 ? 0x83 : sym;
  }
  return { out, used };
}
const L0 = makeCodec(D.program, B).entries(B)[0];
console.log('offset 0x' + L0.off.toString(16) + '  L=' + L0.len);
for (const [name, p4] of [['ORIGINAL-Baeume', D.program], ['NEUE Baeume', TR.readFile('D_SAVIOR/PROGRAM.004')]]) {
  const R = mk(p4);
  console.log('--- ' + name);
  console.log('   mit Budget L*8 : ' + raw(decode(R, BASE + L0.off, L0.len * 8).out));
  console.log('   ohne Limit (4000): ' + raw(decode(R, BASE + L0.off, 4000).out).slice(0, 160));
}
