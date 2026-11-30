// r231a.js — Menue-Woerter als Huffman-Strings suchen UND Umgebung dekodieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');

const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const codec = makeCodec(P4, Buffer.alloc(0));
const cache = new Map();
function codesFor(ctx) {
  if (!cache.has(ctx)) cache.set(ctx, codec.treeCodes(ctx));
  return cache.get(ctx);
}
function bitsFor(text, startCtx) {
  const bits = [];
  let ctx = startCtx;
  for (const ch of text) {
    const sym = ch.charCodeAt(0) & 0xFF;
    const m = codesFor(ctx);
    const c = m && m.get(sym);
    if (!c) return null;
    for (const b of c) bits.push(b);
    ctx = sym;
  }
  return bits;
}
// Dekodiert ab Bitposition (byteOff, shift) bis 0x83/Budget
function decodeAt(B, byteOff, shift, ctx0, maxSym) {
  const k = codec;
  let dp = byteOff, dk = 0x80 >> shift, ctx = ctx0;
  const out = [];
  for (let n = 0; n < (maxSym || 80); n++) {
    const off = k.m16(k.treeBase + ctx * 2);
    if (!off) return { out, err: 'ctx' };
    const ts = k.treeBase + off;
    let tp = ts, tk = 0x80, leaf = 0, sym = -1, guard = 0;
    for (;;) {
      if (guard++ > 3000) return { out, err: 'loop' };
      const t = (k.m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
      if (t === 1) { sym = k.m8(ts - 1 - leaf) & 0xFF; break; }
      const d = (k.m8(dp) & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
      if (d === 0) continue;
      let bal = 1;
      while (bal > 0) {
        const b2 = (k.m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (b2 === 0) bal++; else { bal--; leaf++; }
      }
    }
    if (sym < 0) return { out, err: 'sym' };
    if (sym === 0x83) return { out, err: 'end' };
    out.push(sym);
    ctx = sym;
  }
  return { out, err: 'max' };
}

const texts = ['NEW GAME', 'New Game', 'CONTINUE', 'Continue', 'OPTIONS', 'Option', 'START', 'LOAD GAME', 'CONFIG', 'EXIT'];
const names = ['D_SAVIOR/PROGRAM.495', 'D_SAVIOR/PROGRAM.004', '0BOOT.BIN', 'D_SAVIOR/PROGRAM.500', 'D_SAVIOR/PROGRAM.501', 'D_SAVIOR/PROGRAM.505', 'D_SAVIOR/PROGRAM.506'];
for (const t of texts) {
  for (const ctx of [0x83, 0x20, 0x00, 0x0d]) {
    const bits = bitsFor(t, ctx);
    if (!bits) continue;
    for (const name of names) {
      const d = EU.readFile(name);
      const n = bits.length;
      for (let i = 0; i + (n >> 3) + 2 <= d.length; i++) {
        for (let sh = 0; sh < 8; sh++) {
          let ok = true;
          for (let k = 0; k < n; k++) {
            const bp = sh + k;
            if (((d[i + (bp >> 3)] >> (7 - (bp & 7))) & 1) !== bits[k]) { ok = false; break; }
          }
          if (!ok) continue;
          const r = decodeAt(d, i, sh, ctx, 90);
          const txt = toText(r.out);
          if (/^[ -~]{4,}/.test(txt)) console.log(t + ' | ' + name + ' @0x' + i.toString(16) + '/s' + sh + ' ctx=0x' + ctx.toString(16) + ' -> ' + JSON.stringify(txt.slice(0, 70)));
        }
      }
    }
  }
}
console.log('fertig');
