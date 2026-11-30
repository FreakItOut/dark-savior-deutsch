// r186c.js — Nachbarschaftstest: sind Eintraege an der falschen Stelle getrennt?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const TB = 0x2B75DC;
function mk(B) {
  const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: B }];
  const m8 = a => { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; };
  const m16 = a => (m8(a) << 8) | m8(a + 1);
  return { m8, m16 };
}
function decode(R, dataOff, budget) {
  let dp = dataOff, dk = 0x80, used = 0, ctx = 0x83;
  const out = [];
  for (let n = 0; n < 4000 && used < budget; n++) {
    const off = R.m16(TB + ctx * 2); if (!off) return { out, err: 'ctx', used };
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
const txt = s => s.map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join('');
for (const f of ['507']) {
  const B = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  const R = mk(B);
  const bank = B.readUInt32BE(4) - 0x2B9000, ts = B.readUInt16BE(bank), ng = (ts - 2) / 2;
  let o = bank + ts; const list = [];
  for (let g = 0; g < ng; g++) for (let i = 0; i < 256; i++) { const L = B[o]; list.push({ idx: g * 256 + i, off: o + 1, len: L }); o += 1 + L; }
  for (let idx = 34; idx <= 46; idx++) {
    const e = list[idx];
    const d = decode(R, 0x2B9000 + e.off, e.len * 8);
    console.log('#' + String(idx).padStart(3) + ' L=' + String(e.len).padStart(3) + ' off=0x' + e.off.toString(16).padStart(4) + ' n=' + String(d.out.length).padStart(3) + '  ' + txt(d.out));
    console.log('       roh: ' + B.slice(e.off, e.off + Math.min(e.len, 24)).toString('hex'));
  }
}
