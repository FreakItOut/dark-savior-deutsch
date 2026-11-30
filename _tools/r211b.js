// r211b.js — Dekodierung UEBER 0x83 hinaus (bis Bit-Budget)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { loadDisc, makeCodec } = require('./codec.js');
const { toText } = require('./text.js');

function decodePast(codec, dataOff, budget) {
  // wie codec.decode, aber ohne Stopp bei 0x83; ctx wird bei 0x83 auf 0x83 gesetzt
  const { m8, m16 } = codec;
  const treeBase = 0x2B75DC;
  let dp = dataOff, dk = 0x80, used = 0, ctx = 0x83;
  const out = [];
  for (let n = 0; n < 900 && used < budget; n++) {
    const off = m16(treeBase + ctx * 2);
    if (!off) return { out, err: 'ctx', used };
    const ts = treeBase + off;
    let tp = ts, tk = 0x80, leaf = 0, sym = -1, guard = 0;
    for (;;) {
      if (guard++ > 4000) return { out, err: 'loop', used };
      const t = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
      if (t === 1) { sym = m8(ts - 1 - leaf) & 0xFF; break; }
      const d = (m8(dp) & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
      if (++used > budget) return { out, err: 'budget', used };
      if (d === 0) continue;
      let bal = 1;
      while (bal > 0) {
        const b2 = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (b2 === 0) bal++; else { bal--; leaf++; }
      }
    }
    if (sym < 0) return { out, err: 'sym', used };
    out.push(sym);
    ctx = sym === 0x83 ? 0x83 : sym;
  }
  return { out, used };
}
const raw = s => s.map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join('');

const D = loadDisc();
const TR = makeFsm(fs.readFileSync('_work/testfont_track1.bin'));

// Original 507, Eintrag 124
const Bo = D.file('507');
const ko = makeCodec(D.program, Bo);
const Lo = ko.entries(Bo);
const eo = Lo[124];
console.log('ORIGINAL 507/124  L=' + eo.len);
console.log('  bis Budget: ' + raw(decodePast(ko, 0x2B9000 + eo.off, eo.len * 8).out));

// Neuer Track, Eintrag 124
const Bn = TR.readFile('D_SAVIOR/PROGRAM.507');
const kn = makeCodec(TR.readFile('D_SAVIOR/PROGRAM.004'), Bn);
const Ln = kn.entries(Bn);
const en = Ln[124];
console.log('NEU      507/124  L=' + en.len);
console.log('  bis Budget: ' + raw(decodePast(kn, 0x2B9000 + en.off, en.len * 8).out));
