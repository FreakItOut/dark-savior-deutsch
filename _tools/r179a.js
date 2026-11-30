// r179a.js — Index-Versatz optimieren + alle Slots exportieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const TREE_BASE = 0x2B75DC;
function mk(bankBuf) {
  const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: bankBuf }];
  const m8 = a => { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; };
  const m16 = a => (m8(a) << 8) | m8(a + 1);
  function bits(addr, maxBits) { let p = addr, mask = 0x80, n = 0; return { bit() { if (n++ > maxBits) return -1; const b = m8(p); const v = (b & mask) ? 1 : 0; mask >>= 1; if (mask === 0) { mask = 0x80; p++; } return v; } }; }
  function decode(dataOff, maxBits, delta) {
    const db = bits(dataOff, maxBits); let ctx = 0x83; const out = [];
    for (let n = 0; n < 900; n++) {
      const off = m16(TREE_BASE + ctx * 2);
      if (off === 0) return { out, err: 'ctx' };
      const treeStart = TREE_BASE + off, tb = bits(treeStart, 400);
      let leaf = 0, sym = -1, ok = false;
      for (let g = 0; g < 512; g++) {
        const t = tb.bit(); if (t < 0) break;
        if (t === 1) { sym = m8(treeStart - 1 - leaf + delta) & 0xFF; ok = true; break; }
        const d = db.bit(); if (d < 0) break;
        if (d === 0) continue;
        let bal = 1;
        while (bal > 0) { const b2 = tb.bit(); if (b2 < 0) { bal = 0; break; } if (b2 === 0) bal++; else { bal--; leaf++; } }
      }
      if (!ok) return { out, err: 'ende' };
      ctx = sym; if (sym === 0x83) return { out, ok: true };
      out.push(sym);
    }
    return { out, err: 'lang' };
  }
  return { m8, m16, decode };
}
const FILES = ['507', '508', '509', '517'];
const isLet = c => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 32 || c === 44 || c === 46 || c === 39 || c === 33 || c === 63;
let best = null;
console.log('delta  Buchstaben%  Terminatoren');
for (let delta = -4; delta <= 4; delta++) {
  let chars = 0, good = 0, okc = 0, tot = 0;
  for (const f of FILES) {
    const B = EU.readFile('D_SAVIOR/PROGRAM.' + f);
    const k = mk(B);
    const bank = B.readUInt32BE(4) - 0x2B9000;
    const tsize = B.readUInt16BE(bank);
    let o = bank + tsize;
    for (let i = 0; i < ((tsize - 2) / 2) * 256; i++) {
      const L = B[o];
      const r = k.decode(0x2B9000 + o + 1, L * 8, delta);
      if (r.ok) okc++;
      tot++;
      for (const c of r.out) { chars++; if (isLet(c)) good++; }
      o += 1 + L;
    }
  }
  const p = 100 * good / chars;
  console.log('  ' + String(delta).padStart(2) + '      ' + p.toFixed(1) + '        ' + okc + '/' + tot);
  if (!best || p > best.p) best = { delta, p };
}
console.log('');
console.log('BESTER delta = ' + best.delta + ' (' + best.p.toFixed(1) + '%)');

// Export mit bestem delta
const lines = [];
for (const f of FILES) {
  const B = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  const k = mk(B);
  const bank = B.readUInt32BE(4) - 0x2B9000;
  const tsize = B.readUInt16BE(bank);
  const ngroups = (tsize - 2) / 2;
  let o = bank + tsize;
  lines.push('; ===== PROGRAM.' + f + ' (' + ngroups + ' Gruppen) =====');
  for (let g = 0; g < ngroups; g++) {
    lines.push('; --- Gruppe ' + g + ' ---');
    for (let i = 0; i < 256; i++) {
      const L = B[o];
      const r = k.decode(0x2B9000 + o + 1, L * 8, best.delta);
      const txt = r.out.map(c => (c >= 32 && c < 127) ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join('');
      lines.push(String(g * 256 + i).padStart(4, '0') + ' (' + String(L).padStart(3) + 'B) ' + txt);
      o += 1 + L;
    }
  }
}
fs.writeFileSync('_work/dialog_en.txt', lines.join('\r\n'), 'utf8');
console.log('Export: _work/dialog_en.txt (' + lines.length + ' Zeilen)');
