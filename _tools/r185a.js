// r185a.js — Mehrsegment-Dekodierung bis Bit-Budget L*8
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const B = EU.readFile('D_SAVIOR/PROGRAM.507');
const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: B }];
const m8 = a => { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; };
const m16 = a => (m8(a) << 8) | m8(a + 1);
const TB = 0x2B75DC;

function decodeAll(dataOff, budgetBits) {
  let dp = dataOff, dk = 0x80, used = 0, ctx = 0x83;
  const segs = [];
  let cur = [];
  for (let n = 0; n < 2000; n++) {
    if (used >= budgetBits) { if (cur.length) segs.push(cur); return { segs, used, end: 'budget' }; }
    const off = m16(TB + ctx * 2);
    if (!off) { if (cur.length) segs.push(cur); return { segs, used, err: 'ctx' }; }
    const ts = TB + off;
    let tp = ts, tk = 0x80, leaf = 0, sym = -1, guard = 0;
    for (;;) {
      if (guard++ > 4000) return { segs, used, err: 'loop' };
      const t = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
      if (t === 1) { sym = m8(ts - 1 - leaf) & 0xFF; break; }
      const d = (m8(dp) & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
      used++;
      if (used > budgetBits) { if (cur.length) segs.push(cur); return { segs, used, end: 'budget' }; }
      if (d === 0) continue;
      let bal = 1;
      while (bal > 0) {
        const b2 = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (b2 === 0) bal++; else { bal--; leaf++; }
      }
    }
    if (sym === 0x83) { segs.push(cur); cur = []; ctx = 0x83; continue; }
    cur.push(sym); ctx = sym;
  }
  if (cur.length) segs.push(cur);
  return { segs, used, err: 'lang' };
}
const rnd = segs => segs.map(s => s.map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join('')).join(' | ');
const bank = B.readUInt32BE(4) - 0x2B9000, ts0 = B.readUInt16BE(bank);
let o = bank + ts0;
for (let i = 0; i < 12; i++) {
  const L = B[o];
  const r = decodeAll(0x2B9000 + o + 1, L * 8);
  console.log('#' + i + ' L=' + String(L).padStart(3) + ' bits=' + String(r.used).padStart(4) + '/' + (L * 8) + '  Segmente=' + r.segs.length + (r.end ? ' [' + r.end + ']' : '') + (r.err ? ' [' + r.err + ']' : ''));
  console.log('     ' + rnd(r.segs).slice(0, 160));
  o += 1 + L;
}
