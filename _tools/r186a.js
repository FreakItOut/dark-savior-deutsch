// r186a.js — Referenzeintrag [517]#0126 Symbol fuer Symbol
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const B = EU.readFile('D_SAVIOR/PROGRAM.517');
const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: B }];
const m8 = a => { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; };
const m16 = a => (m8(a) << 8) | m8(a + 1);
const TB = 0x2B75DC;

function decode(dataOff, budgetBits) {
  let dp = dataOff, dk = 0x80, used = 0, ctx = 0x83;
  const out = [];
  for (let n = 0; n < 2000 && used < budgetBits; n++) {
    const off = m16(TB + ctx * 2); if (!off) return { out, err: 'ctx' };
    const ts = TB + off;
    let tp = ts, tk = 0x80, leaf = 0, path = '', sym = -1, guard = 0;
    for (;;) {
      if (guard++ > 4000) return { out, err: 'loop' };
      const t = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
      if (t === 1) { sym = m8(ts - 1 - leaf) & 0xFF; break; }
      const d = (m8(dp) & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
      path += d;
      if (++used > budgetBits) return { out, err: 'budget' };
      if (d === 0) continue;
      let bal = 1;
      while (bal > 0) {
        const b2 = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (b2 === 0) bal++; else { bal--; leaf++; }
      }
    }
    if (sym < 0) return { out, err: 'sym' };
    out.push({ sym, ctx, leaf, path, used });
    if (sym === 0x83) ctx = 0x83; else ctx = sym;
  }
  return { out, used };
}
function entryList(buf) {
  const bank = buf.readUInt32BE(4) - 0x2B9000, ts = buf.readUInt16BE(bank), ng = (ts - 2) / 2;
  let o = bank + ts; const list = [];
  for (let g = 0; g < ng; g++) for (let i = 0; i < 256; i++) { const L = buf[o]; list.push({ idx: g * 256 + i, off: o, len: L }); o += 1 + L; }
  return list;
}
const list = entryList(B);
const e = list[126];
console.log('[517] #126  Datei-Offset 0x' + e.off.toString(16) + '  L=' + e.len);
const r = decode(0x2B9000 + e.off + 1, e.len * 8);
console.log('Symbole: ' + r.out.length + '  Bits: ' + r.used + '/' + (e.len * 8) + (r.err ? '  [' + r.err + ']' : ''));
console.log('');
console.log('Nr  Sym  Chr  Ctx  Leaf  Pfad');
r.out.forEach((x, i) => {
  const ch = x.sym >= 32 && x.sym < 127 ? String.fromCharCode(x.sym) : '{' + x.sym.toString(16).padStart(2, '0') + '}';
  console.log(String(i).padStart(2) + '  0x' + x.sym.toString(16).padStart(2, '0') + ' ' + ch.padEnd(4) +
    ' 0x' + x.ctx.toString(16).padStart(2, '0') + '  ' + String(x.leaf).padStart(1) + '  ' + x.path);
});
console.log('');
console.log('Als Text: ' + r.out.map(x => x.sym >= 32 && x.sym < 127 ? String.fromCharCode(x.sym) : '{' + x.sym.toString(16) + '}').join(''));
