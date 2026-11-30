// r181a.js — Steuercode-Statistik und Kontexte
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const TB = 0x2B75DC;
function mk(B) {
  const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: B }];
  const m8 = a => { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; };
  const m16 = a => (m8(a) << 8) | m8(a + 1);
  function bits(a, mb) { let p = a, mk2 = 0x80, n = 0; return { bit() { if (n++ > mb) return -1; const b = m8(p); const v = (b & mk2) ? 1 : 0; mk2 >>= 1; if (mk2 === 0) { mk2 = 0x80; p++; } return v; } }; }
  return {
    m8, m16,
    dec(off, mb) {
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
    }
  };
}
const all = [];
for (const f of ['507', '508', '509', '517']) {
  const B = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  const k = mk(B);
  const bank = B.readUInt32BE(4) - 0x2B9000, ts = B.readUInt16BE(bank), ng = (ts - 2) / 2;
  let o = bank + ts;
  for (let g = 0; g < ng; g++) for (let i = 0; i < 256; i++) {
    const L = B[o];
    const r = k.dec(0x2B9000 + o + 1, L * 8);
    all.push({ f, idx: g * 256 + i, syms: r.out, ok: r.ok });
    o += 1 + L;
  }
}
// Histogramm der Steuercodes
const hist = new Map(), after = new Map();
for (const e of all) {
  const s = e.syms;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c < 0x20) {
      hist.set(c, (hist.get(c) || 0) + 1);
      if (i + 1 < s.length) {
        const key = c + ':' + s[i + 1];
        after.set(key, (after.get(key) || 0) + 1);
      }
    }
  }
}
console.log('=== Steuercodes (Haeufigkeit) ===');
[...hist].sort((a, b) => b[1] - a[1]).forEach(([c, n]) => console.log('  {' + c.toString(16).padStart(2, '0') + '}: ' + n));
console.log('');
console.log('=== Code + Folgebyte (Top 25) ===');
const af = [...after].map(([k, n]) => ({ code: parseInt(k.split(':')[0]), next: parseInt(k.split(':')[1]), n }));
af.sort((a, b) => b.n - a.n);
for (const x of af.slice(0, 25)) console.log('  {' + x.code.toString(16).padStart(2, '0') + '}{' + x.next.toString(16).padStart(2, '0') + '}: ' + x.n);
// Kontexte fuer {06}
console.log('');
console.log('=== Kontexte fuer {06}+Byte (max 14) ===');
let shown = 0;
for (const e of all) {
  const s = e.syms;
  for (let i = 0; i < s.length - 1; i++) {
    if (s[i] === 0x06) {
      const ctx = s.slice(Math.max(0, i - 14), i + 4).map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join('');
      console.log('  [' + e.f + ' #' + e.idx + '] ...' + ctx + '...');
      if (++shown >= 14) break;
    }
  }
  if (shown >= 14) break;
}
