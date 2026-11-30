// r211c.js — Varianten der Baumauslegung gegen den Screenshot pruefen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { toText } = require('./text.js');
const TR = makeFsm(fs.readFileSync('_work/testfont_track1.bin'));
const P4 = TR.readFile('D_SAVIOR/PROGRAM.004');
const B = TR.readFile('D_SAVIOR/PROGRAM.507');
const TB = 0x2B75DC;
const BASE = 0x2B9000;
const m8 = a => { if (a >= BASE && a < BASE + B.length) return B[a - BASE]; const o = a - 0x292000; return o >= 0 && o < P4.length ? P4[o] : 0; };
const m16 = a => (m8(a) << 8) | m8(a + 1);
function entries() {
  const bank = B.readUInt32BE(4) - BASE, ts = B.readUInt16BE(bank), ng = (ts - 2) / 2;
  let o = bank + ts; const list = [];
  for (let g = 0; g < ng; g++) for (let i = 0; i < 256; i++) { const L = B[o]; list.push({ idx: g * 256 + i, off: o + 1, len: L }); o += 1 + L; }
  return list;
}
const L = entries();
const e = L[124];
function decode(variant, dataOff, budget) {
  let dp = dataOff, dk = 0x80, used = 0, ctx = 0x83;
  const out = [];
  for (let n = 0; n < 900 && used < budget; n++) {
    const ci = variant.treeShift === 1 ? ctx + 1 : variant.treeShift === -1 ? ctx - 1 : ctx;
    if (ci < 0 || ci > 131) return { out, err: 'ctx' };
    const off = m16(TB + ci * 2);
    if (!off) return { out, err: 'ctx' };
    const ts = TB + off;
    let tp = ts, tk = 0x80, leaf = 0, sym = -1, guard = 0;
    // Symbolanzahl im Baum zaehlen (fuer 'reversed'-Variante)
    for (;;) {
      if (guard++ > 4000) return { out, err: 'loop' };
      const t = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
      if (t === 1) { sym = m8(ts - 1 - leaf) & 0xFF; break; }
      const d = (m8(dp) & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
      if (++used > budget) return { out, err: 'budget' };
      if (d === 0) continue;
      let bal = 1;
      while (bal > 0) {
        const b2 = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (b2 === 0) bal++; else { bal--; leaf++; }
      }
    }
    if (sym < 0) return { out, err: 'sym' };
    out.push(sym);
    ctx = sym === 0x83 ? 0x83 : sym;
  }
  return { out };
}
const raw = s => s.map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join('');
for (const [name, v] of [['normal', {}], ['ctx-1', { treeShift: -1 }], ['ctx+1', { treeShift: 1 }]]) {
  const r = decode(v, BASE + e.off, e.len * 8);
  console.log('--- ' + name + ': ' + raw(r.out));
}
