// r178d.js — laengere lesbare Passagen aus 507
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const BANK = EU.readFile('D_SAVIOR/PROGRAM.507');
const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: BANK }];
function m8(a) { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; }
const m16 = a => (m8(a) << 8) | m8(a + 1);
const TREE_BASE = 0x2B75DC;
function bits(addr, maxBits) { let p = addr, mask = 0x80, n = 0; return { bit() { if (n++ > maxBits) return -1; const b = m8(p); const v = (b & mask) ? 1 : 0; mask >>= 1; if (mask === 0) { mask = 0x80; p++; } return v; } }; }
function decode(dataOff, maxBits) {
  const db = bits(dataOff, maxBits); let ctx = 0x83; const out = [];
  for (let n = 0; n < 800; n++) {
    const off = m16(TREE_BASE + ctx * 2);
    if (off === 0) return { out, err: 'ctx' };
    const treeStart = TREE_BASE + off, tb = bits(treeStart, 400);
    let leaf = 0, sym = -1, ok = false;
    for (let g = 0; g < 512; g++) {
      const t = tb.bit(); if (t < 0) break;
      if (t === 1) { sym = m8(treeStart - 1 - leaf) & 0xFF; ok = true; break; }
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
const bank = 0x1FC4;
const entries = [];
{ let o = bank + BANK.readUInt16BE(bank); for (let i = 0; i < 1030; i++) { const L = BANK[o]; entries.push({ i, off: o, len: L }); o += 1 + L; } }
const isLet = c => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 32 || c === 44 || c === 46 || c === 39 || c === 33 || c === 63;
const scored = [];
for (const ent of entries) {
  const r = decode(0x2B9000 + ent.off + 1, ent.len * 8);
  if (r.out.length < 40) continue;
  const good = r.out.filter(isLet).length / r.out.length;
  if (good > 0.9) scored.push({ i: ent.i, good, n: r.out.length, txt: r.out.map(c => (c >= 32 && c < 127) ? String.fromCharCode(c) : '·').join('') });
}
scored.sort((a, b) => b.n - a.n);
console.log('Eintraege mit >90% lesbaren Zeichen und >=40 Symbolen: ' + scored.length);
for (const s of scored.slice(0, 8)) {
  console.log('');
  console.log('#' + s.i + '  (' + s.n + ' Symbole, ' + (100 * s.good).toFixed(0) + '% sauber)');
  const t = s.txt;
  for (let k = 0; k < t.length; k += 92) console.log('   ' + t.slice(k, k + 92));
}
