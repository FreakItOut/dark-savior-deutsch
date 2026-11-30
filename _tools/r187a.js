// r187a.js — Startkontext + Bitphase per Sprachmodell bestimmen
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
function decode(R, dataOff, budget, startCtx, skipBits) {
  let dp = dataOff, dk = 0x80, used = 0, ctx = startCtx;
  for (let s = 0; s < (skipBits || 0); s++) { dk >>= 1; if (dk === 0) { dk = 0x80; dp++; } used++; }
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
function entries(B) {
  const bank = B.readUInt32BE(4) - 0x2B9000, ts = B.readUInt16BE(bank), ng = (ts - 2) / 2;
  let o = bank + ts; const list = [];
  for (let g = 0; g < ng; g++) for (let i = 0; i < 256; i++) { const L = B[o]; list.push({ idx: g * 256 + i, off: o + 1, len: L }); o += 1 + L; }
  return list;
}
const txt = s => s.map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join('');
const clean = s => s.map(c => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) ? String.fromCharCode(c).toLowerCase() : c === 0x20 ? ' ' : ' ').join('');

// 1) Korpus aufbauen
const corpus = {};
for (const f of ['507', '508', '509', '517']) {
  const B = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  const R = mk(B);
  for (const e of entries(B)) corpus[f + ':' + e.idx] = decode(R, 0x2B9000 + e.off, e.len * 8, 0x83, 0);
}
const freq = new Map();
for (const k in corpus) {
  for (const w of clean(corpus[k].out).split(/\s+/)) {
    if (w.length < 2) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
}
const total = [...freq.values()].reduce((a, b) => a + b, 0);
console.log('Woerter im Modell: ' + freq.size + '  Tokens: ' + total);
const score = out => {
  const ws = clean(out).split(/\s+/).filter(w => w.length >= 2);
  if (!ws.length) return -99;
  let s = 0;
  for (const w of ws) s += Math.log((freq.get(w) || 0.3) / total);
  return s / ws.length;
};
// 2) Suche fuer Problemtraeger
const B = EU.readFile('D_SAVIOR/PROGRAM.507');
const R = mk(B), L = entries(B);
const prevLast = idx => { const d = corpus['507:' + (idx - 1)]; return d && d.out.length ? d.out[d.out.length - 1] : 0x83; };
for (const idx of [37, 38, 39, 40, 35, 36, 41, 0, 3]) {
  const e = L[idx];
  const cands = [];
  for (let c = 0; c < 132; c++) for (let k = 0; k < 8; k++) {
    const d = decode(R, 0x2B9000 + e.off, e.len * 8, c, k);
    if (d.out.length < 6) continue;
    cands.push({ c, k, s: score(d.out), out: d.out });
  }
  cands.sort((a, b) => b.s - a.s);
  const std = cands.find(x => x.c === 0x83 && x.k === 0);
  const pl = prevLast(idx);
  const carry = cands.find(x => x.c === pl && x.k === 0);
  console.log('');
  console.log('### [507]#' + idx + '  L=' + e.len + '  Standard-Score ' + (std ? std.s.toFixed(2) : '-') + '  Carry(ctx=0x' + pl.toString(16) + ') ' + (carry ? carry.s.toFixed(2) : '-'));
  for (const x of cands.slice(0, 4)) {
    console.log('   ctx=0x' + x.c.toString(16).padStart(2, '0') + ' skip=' + x.k + ' score=' + x.s.toFixed(2) + '  ' + txt(x.out).slice(0, 95));
  }
}
