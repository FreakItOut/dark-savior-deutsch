// r234a.js — Huffman-Textsuche mit strengem Filter in Kandidaten-Dateien
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');

const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const k = makeCodec(P4, Buffer.alloc(0));

function decodeAt(B, byteOff, shift, ctx0, maxSym) {
  let dp = byteOff, dk = 0x80 >> shift, ctx = ctx0;
  const out = [];
  for (let n = 0; n < maxSym; n++) {
    const off = k.m16(k.treeBase + ctx * 2);
    if (!off) return null;
    const ts = k.treeBase + off;
    let tp = ts, tk = 0x80, leaf = 0, sym = -1, guard = 0;
    for (;;) {
      if (guard++ > 3000) return null;
      const t = (k.m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
      if (t === 1) { sym = k.m8(ts - 1 - leaf) & 0xFF; break; }
      if (dp >= B.length) return null;
      const d = (B[dp] & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
      if (d === 0) continue;
      let bal = 1;
      while (bal > 0) {
        const b2 = (k.m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (b2 === 0) bal++; else { bal--; leaf++; }
      }
    }
    if (sym < 0) return null;
    if (sym === 0x83) return { out, err: 'end' };
    out.push(sym);
    ctx = sym;
  }
  return { out, err: 'max' };
}

const files = ['510', '511', '512', '500', '501', '502', '503', '504', '505', '506', '496', '531'];
for (const f of files) {
  const B = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  const hits = [];
  for (let bit = 0; bit < B.length * 8; bit++) {
    const r = decodeAt(B, bit >> 3, bit & 7, 0x83, 48);
    if (!r || r.out.length < 10) continue;
    const s = r.out.map(c => (c >= 0x20 && c < 0x7f) ? String.fromCharCode(c) : '\u0000');
    if (s.includes('\u0000')) continue;
    const t = s.join('');
    const letters = (t.match(/[A-Za-z ]/g) || []).length;
    if (letters / t.length < 0.95) continue;
    if ((t.match(/ /g) || []).length < 2) continue;
    hits.push('@bit ' + bit + ': ' + JSON.stringify(t));
    if (hits.length > 6) break;
  }
  console.log('=== ' + f + ': ' + hits.length);
  for (const h of hits.slice(0, 6)) console.log('   ' + h);
}
