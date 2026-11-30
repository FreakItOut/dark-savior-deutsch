// r226a.js — 514/515 mit den globalen Baeumen an allen Bit-Offsets dekodieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');

const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));

function scan(trackName, F, program, file, needle) {
  const B = F.readFile('D_SAVIOR/PROGRAM.' + file);
  const k = makeCodec(program, B);
  const hits = [];
  for (let bit = 0; bit < B.length * 8 - 8; bit += 1) {
    const dp0 = bit >> 3, sh = bit & 7;
    // Dekoder mit Startmaske 0x80>>sh
    let dp = dp0, dk = 0x80 >> sh, ctx = 0x83;
    let out = [], ok = true;
    for (let n = 0; n < 60; n++) {
      const off = k.m16(k.treeBase + ctx * 2);
      if (!off) { ok = false; break; }
      const ts = k.treeBase + off;
      let tp = ts, tk = 0x80, leaf = 0, sym = -1, guard = 0;
      for (;;) {
        if (guard++ > 2000) { ok = false; break; }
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
      if (!ok || sym < 0) { ok = false; break; }
      if (sym === 0x83) break;
      out.push(sym);
      ctx = sym;
    }
    if (!ok || out.length < 6) continue;
    const t = out.map(c => (c >= 0x20 && c < 0x7f) ? String.fromCharCode(c) : ' ').join('');
    if (!/^[A-Za-z0-9 .,'!?-]+$/.test(t)) continue;
    if (/[A-Za-z]{3,} [A-Za-z]{2,}/.test(t)) hits.push('0x' + dp0.toString(16) + ' sh' + sh + ': ' + t);
  }
  console.log('=== ' + trackName + ' ' + file + '  Treffer: ' + hits.length);
  for (const h of hits.slice(0, 12)) console.log('   ' + h);
  for (const h of hits) if (/rose|fleur|bleu/i.test(h)) console.log('   >>> ' + h);
}

scan('EU', EU, EU.readFile('D_SAVIOR/PROGRAM.004'), '514', 'rose');
scan('FR', FR, FR.readFile('D_SAVIOR/PROGRAM.004'), '514', 'rose');
