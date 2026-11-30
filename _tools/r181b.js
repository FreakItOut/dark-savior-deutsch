// r181b.js — Symbolwert-Verteilung + {06}-Namenstabelle aus Kontexten
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const TB = 0x2B75DC;
function mk(B) {
  const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: B }];
  const m8 = a => { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; };
  const m16 = a => (m8(a) << 8) | m8(a + 1);
  function bits(a, mb) { let p = a, k = 0x80, n = 0; return { bit() { if (n++ > mb) return -1; const b = m8(p); const v = (b & k) ? 1 : 0; k >>= 1; if (k === 0) { k = 0x80; p++; } return v; } }; }
  return { m8, m16, dec(off, mb) {
    const db = bits(off, mb); let ctx = 0x83; const out = [];
    for (let n = 0; n < 900; n++) {
      const o = m16(TB + ctx * 2); if (!o) return { out, err: 'ctx' };
      const ts = TB + o, tb = bits(ts, 400);
      let leaf = 0, sym = -1, ok = false;
      for (let g = 0; g < 512; g++) {
        const t = tb.bit(); if (t < 0) break;
        if (t === 1) { sym = m8(ts - 1 - leaf) & 0xFF; ok = true; break; }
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
  } };
}
const all = [];
for (const f of ['507', '508', '509', '517']) {
  const B = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  const k = mk(B); const bank = B.readUInt32BE(4) - 0x2B9000, ts = B.readUInt16BE(bank), ng = (ts - 2) / 2;
  let o = bank + ts;
  for (let g = 0; g < ng; g++) for (let i = 0; i < 256; i++) { const L = B[o]; const r = k.dec(0x2B9000 + o + 1, L * 8); all.push({ f, idx: g * 256 + i, syms: r.out }); o += 1 + L; }
}
const h = new Map();
for (const e of all) for (const c of e.syms) h.set(c, (h.get(c) || 0) + 1);
const hi = [...h].filter(([c]) => c >= 0x80).sort((a, b) => b[1] - a[1]);
console.log('Symbole >= 0x80: ' + hi.length + ' verschiedene, Gesamt ' + hi.reduce((a, x) => a + x[1], 0));
console.log('Top: ' + hi.slice(0, 15).map(([c, n]) => '0x' + c.toString(16) + ':' + n).join(' '));
console.log('');
// Alle {06}-Indizes mit Beispielkontexten
const names = new Map();
for (const e of all) {
  const s = e.syms;
  for (let i = 0; i < s.length - 1; i++) if (s[i] === 0x06) {
    const id = s[i + 1];
    if (!names.has(id)) names.set(id, []);
    if (names.get(id).length < 3) {
      names.get(id).push(s.slice(Math.max(0, i - 24), i + 10).map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join(''));
    }
  }
}
console.log('Verschiedene {06}-Indizes: ' + names.size);
const sorted = [...names].sort((a, b) => a[0] - b[0]);
for (const [id, ex] of sorted.slice(0, 24)) {
  console.log('  {' + id.toString(16).padStart(2, '0') + '}  ' + ex[0]);
}
