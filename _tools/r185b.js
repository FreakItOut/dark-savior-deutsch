// r185b.js — Qualitaet pro Bank mit Budget-Dekodierung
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
function decAll(R, dataOff, budget) {
  let dp = dataOff, dk = 0x80, used = 0, ctx = 0x83;
  const out = [];
  for (let n = 0; n < 2000 && used < budget; n++) {
    const off = R.m16(TB + ctx * 2); if (!off) break;
    const ts = TB + off;
    let tp = ts, tk = 0x80, leaf = 0, sym = -1, guard = 0;
    for (;;) {
      if (guard++ > 4000) { return out; }
      const t = (R.m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
      if (t === 1) { sym = R.m8(ts - 1 - leaf) & 0xFF; break; }
      const d = (R.m8(dp) & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
      if (++used > budget) break;
      if (d === 0) continue;
      let bal = 1;
      while (bal > 0) {
        const b2 = (R.m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (b2 === 0) bal++; else { bal--; leaf++; }
      }
    }
    if (sym < 0) break;
    if (sym === 0x83) { ctx = 0x83; continue; }
    out.push(sym); ctx = sym;
  }
  return out;
}
const isLet = c => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 32 || c === 44 || c === 46 || c === 39;
for (const f of ['507', '508', '509', '517']) {
  const B = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  const R = mk(B);
  const bank = B.readUInt32BE(4) - 0x2B9000, ts = B.readUInt16BE(bank), ng = (ts - 2) / 2;
  let o = bank + ts, chars = 0, good = 0, n = 0;
  const samples = [];
  for (let g = 0; g < ng; g++) for (let i = 0; i < 256; i++) {
    const L = B[o];
    const out = decAll(R, 0x2B9000 + o + 1, L * 8);
    for (const c of out) { chars++; if (isLet(c)) good++; }
    n++;
    if (samples.length < 2 && out.length > 30) {
      const g2 = out.filter(isLet).length / out.length;
      if (g2 > 0.85) samples.push('#' + (g * 256 + i) + ' "' + out.map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '.').join('').slice(0, 70) + '"');
    }
    o += 1 + L;
  }
  console.log(f + ': ' + n + ' Eintraege, Buchstaben ' + (100 * good / chars).toFixed(1) + '%');
  for (const s of samples) console.log('    ' + s);
}
