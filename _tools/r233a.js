// r233a.js — Huffman-Textsuche in Menue-/Programmdateien (alle Bitpositionen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');

const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));

function makeDec(program) {
  const k = makeCodec(program, Buffer.alloc(0));
  return function decodeAt(B, byteOff, shift, ctx0, maxSym) {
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
  };
}
const decEU = makeDec(EU.readFile('D_SAVIOR/PROGRAM.004'));
const decFR = makeDec(FR.readFile('D_SAVIOR/PROGRAM.004'));

function scan(tag, F, dec, file) {
  const B = F.readFile('D_SAVIOR/PROGRAM.' + file);
  const found = new Map();
  for (let bit = 0; bit < B.length * 8; bit += 1) {
    const r = dec(B, bit >> 3, bit & 7, 0x83, 40);
    if (!r || r.out.length < 6) continue;
    const t = r.out.map(c => (c >= 0x20 && c < 0x7f) ? String.fromCharCode(c) : ' ');
    const s = t.join('');
    if (!/^[ -~]+$/.test(s)) continue;
    if (!/[A-Za-z]{2,} [A-Za-z]{2,}/.test(s)) continue;
    if (!found.has(s)) found.set(s, bit);
  }
  console.log('=== ' + tag + ' ' + file + ': ' + found.size + ' Textkandidaten');
  let n = 0;
  for (const [s, bit] of found) { console.log('   @bit ' + bit + ' (0x' + Math.floor(bit / 8).toString(16) + '): ' + JSON.stringify(s)); if (++n >= 25) break; }
}
scan('EU', EU, decEU, '495');
scan('FR', FR, decFR, '495');
