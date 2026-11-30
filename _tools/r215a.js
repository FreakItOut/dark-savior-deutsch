// r215a.js — Woher kommt "Kort"? Brute-Force ueber Kontext + Bit-Offset (+Treesatz)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');

const TR = makeFsm(fs.readFileSync('_work/diag_track1.bin'));
const P4new = TR.readFile('D_SAVIOR/PROGRAM.004');
const Bnew = TR.readFile('D_SAVIOR/PROGRAM.507');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4old = EU.readFile('D_SAVIOR/PROGRAM.004');
const Bold = EU.readFile('D_SAVIOR/PROGRAM.507');

const BASE = 0x2B9000, TB = 0x2B75DC;

function mk(program, bank) {
  const m8 = a => {
    if (a >= BASE && a < BASE + bank.length) return bank[a - BASE];
    const o = a - 0x292000;
    if (o >= 0 && o < program.length) return program[o];
    return 0;
  };
  const m16 = a => (m8(a) << 8) | m8(a + 1);
  function decode(dataOff, bitSkip, ctx0, maxSym) {
    // bitSkip: Anzahl zu ueberspringender Bits ab dataOff
    let dp = dataOff + (bitSkip >> 3), dk = 0x80 >> (bitSkip & 7), used = 0, ctx = ctx0;
    const out = [];
    for (let n = 0; n < (maxSym || 40); n++) {
      const off = m16(TB + ctx * 2);
      if (!off) return { out, err: 'ctx' };
      const ts = TB + off;
      let tp = ts, tk = 0x80, leaf = 0, sym = -1, guard = 0;
      for (;;) {
        if (guard++ > 4000) return { out, err: 'loop' };
        const t = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (t === 1) { sym = m8(ts - 1 - leaf) & 0xFF; break; }
        const d = (m8(dp) & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
        used++;
        if (d === 0) continue;
        let bal = 1;
        while (bal > 0) {
          const b2 = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
          if (b2 === 0) bal++; else { bal--; leaf++; }
        }
      }
      out.push(sym);
      if (sym === 0x83) return { out, used };
      ctx = sym;
    }
    return { out, used };
  }
  return { m8, m16, decode };
}
const str = o => o.map(c => (c >= 32 && c < 127) ? String.fromCharCode(c) : '{' + c.toString(16) + '}').join('');

const kOld = makeCodec(P4old, Bold);
const Lold = kOld.entries(Bold);
const eO = Lold[124];

// Kandidaten-Datenbereiche: Original-Eintrag 124 und der Diag-Eintrag 124
const sets = [
  ['ORIG-Trees/ORIG-Daten', mk(P4old, Bold), BASE + eO.off],
];
// Diag-Eintrag finden (mit altem Codec auf neuer Bank)
const kNew = makeCodec(P4new, Bnew);
const Lnew = kNew.entries(Bnew);
sets.push(['ORIG-Trees/NEUE-Daten', mk(P4old, Bnew), BASE + Lnew[124].off]);
sets.push(['NEUE-Trees/NEUE-Daten', mk(P4new, Bnew), BASE + Lnew[124].off]);

for (const [name, R, base] of sets) {
  console.log('=== ' + name + '  @0x' + base.toString(16));
  const hits = [];
  for (let ctx = 0; ctx < 132; ctx++) {
    for (let skip = 0; skip < 40; skip++) {
      const r = R.decode(base, skip, ctx, 12);
      const s = str(r.out);
      if (s.startsWith('Kort') || s.includes('Kort')) hits.push('ctx=0x' + ctx.toString(16) + ' skip=' + skip + ' -> ' + s);
    }
  }
  console.log(hits.length ? hits.slice(0, 20).join('\n') : '  kein "Kort" gefunden');
}
