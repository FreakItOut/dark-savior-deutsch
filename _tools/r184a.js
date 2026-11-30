// r184a.js — Bit-Buchhaltung fuer kleine Eintraege
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const B = EU.readFile('D_SAVIOR/PROGRAM.507');
const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: B }];
const m8 = a => { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; };
const m16 = a => (m8(a) << 8) | m8(a + 1);
const TB = 0x2B75DC;

// Baum dumpen: Bitstring, Blaetter, Symbolarray
function dumpTree(ctx) {
  const off = m16(TB + ctx * 2);
  if (!off) return null;
  const ts = TB + off;
  let p = ts, k = 0x80;
  const readBit = () => { const b = m8(p); const v = (b & k) ? 1 : 0; k >>= 1; if (k === 0) { k = 0x80; p++; } return v; };
  const leaves = []; let guard = 0;
  const bits = [];
  function rec(depth, path) {
    if (guard++ > 4000) return;
    const b = readBit(); bits.push(b);
    if (b === 1) { leaves.push({ sym: m8(ts - 1 - leaves.length) & 0xFF, depth, path }); return; }
    rec(depth + 1, path + '0'); rec(depth + 1, path + '1');
  }
  rec(0, '');
  return { off, ts, bitsUsed: bits.length, bytes: Math.ceil(bits.length / 8), leaves };
}
// Decoder mit Bit-Protokoll
function decodeTrace(dataOff, maxBits) {
  let dp = dataOff, dk = 0x80, dbits = 0, ctx = 0x83;
  const syms = [], paths = [];
  for (let n = 0; n < 200; n++) {
    const off = m16(TB + ctx * 2); if (!off) return { syms, err: 'ctx' };
    const ts = TB + off;
    let tp = ts, tk = 0x80, leaf = 0, path = '', guard = 0;
    let sym = -1;
    for (;;) {
      if (guard++ > 4000) return { syms, err: 'loop' };
      const tb = m8(tp); const t = (tb & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
      if (t === 1) { sym = m8(ts - 1 - leaf) & 0xFF; break; }
      const dbb = m8(dp); const d = (dbb & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
      dbits++; path += d;
      if (dbits > maxBits) return { syms, err: 'bits' };
      if (d === 0) continue;
      let bal = 1;
      while (bal > 0) {
        const b2 = m8(tp) & tk ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (b2 === 0) bal++; else { bal--; leaf++; }
      }
    }
    ctx = sym; paths.push(path);
    if (sym === 0x83) return { syms, paths, ok: true, dbits };
    syms.push(sym);
  }
  return { syms, err: 'lang' };
}
const bank = B.readUInt32BE(4) - 0x2B9000, ts0 = B.readUInt16BE(bank);
let o = bank + ts0;
for (let i = 0; i < 10; i++) {
  const L = B[o];
  const r = decodeTrace(0x2B9000 + o + 1, L * 8 * 8);
  const txt = r.syms.map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join('');
  console.log('#' + i + '  L=' + String(L).padStart(3) + '  Symbole=' + String(r.syms.length).padStart(2) +
    '  Datenbits=' + String(r.dbits).padStart(4) + '  (L*8=' + (L * 8) + ')  ' + (r.err || 'OK') + '  "' + txt.slice(0, 40) + '"');
  o += 1 + L;
}
console.log('');
const t = dumpTree(0x83);
console.log('Baum ctx 0x83: offset=0x' + t.off.toString(16) + '  bits=' + t.bitsUsed + ' (' + t.bytes + ' B)  Blaetter=' + t.leaves.length);
console.log('  Blaetter: ' + t.leaves.map(l => (l.sym >= 32 && l.sym < 127 ? String.fromCharCode(l.sym) : '{' + l.sym.toString(16) + '}') + '@' + l.depth).join(' '));
