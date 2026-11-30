// r180a.js — Mapping anwenden + bereinigter Export
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const TREE_BASE = 0x2B75DC;

// Zeichen-Codepage (aus #0126 und weiteren Belegen abgeleitet)
const CH = { 0x38: '.', 0x36: ',', 0x31: "'", 0x2B: '?' };
function mk(bankBuf) {
  const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: bankBuf }];
  const m8 = a => { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; };
  const m16 = a => (m8(a) << 8) | m8(a + 1);
  function bits(addr, maxBits) { let p = addr, mask = 0x80, n = 0; return { bit() { if (n++ > maxBits) return -1; const b = m8(p); const v = (b & mask) ? 1 : 0; mask >>= 1; if (mask === 0) { mask = 0x80; p++; } return v; } }; }
  function raw(dataOff, maxBits) {
    const db = bits(dataOff, maxBits); let ctx = 0x83; const out = [];
    for (let n = 0; n < 900; n++) {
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
  return { raw };
}
// Steuerzeichen-Auswertung
function render(syms) {
  let s = '';
  for (let i = 0; i < syms.length; i++) {
    const c = syms[i];
    if (c === 0x00) { s += '\n'; continue; }
    if (c === 0x02 && syms[i + 1] === 0x07) { s += '\n--- Seite ---\n'; i++; continue; }
    if (c === 0x06) { s += '{NAME:' + (syms[i + 1] !== undefined ? syms[i + 1].toString(16) : '?') + '}'; i++; continue; }
    if (c < 0x20) { s += '{' + c.toString(16).padStart(2, '0') + '}'; continue; }
    s += CH[c] || String.fromCharCode(c);
  }
  return s;
}
const FILES = ['507', '508', '509', '517'];
const all = [];
for (const f of FILES) {
  const B = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  const k = mk(B);
  const bank = B.readUInt32BE(4) - 0x2B9000;
  const tsize = B.readUInt16BE(bank);
  const ngroups = (tsize - 2) / 2;
  let o = bank + tsize;
  for (let g = 0; g < ngroups; g++) for (let i = 0; i < 256; i++) {
    const L = B[o];
    const r = k.raw(0x2B9000 + o + 1, L * 8);
    all.push({ file: f, idx: g * 256 + i, len: L, syms: r.out, ok: r.ok });
    o += 1 + L;
  }
}
// Ausgabe
let out = [];
for (const f of FILES) {
  out.push('; ================= PROGRAM.' + f + ' =================');
  for (const e of all.filter(x => x.file === f)) {
    out.push('[' + f + '] ' + String(e.idx).padStart(4, '0') + ' (' + e.len + 'B)' + (e.ok ? '' : ' !'));
    out.push(render(e.syms));
  }
}
fs.writeFileSync('_work/dialog_de_source.txt', out.join('\r\n'), 'utf8');
console.log('Export: _work/dialog_de_source.txt (' + out.length + ' Zeilen)');
// Statistik + Beispiele
const clean = all.filter(e => { const t = render(e.syms); return e.ok && t.length > 60 && (t.match(/[^A-Za-z0-9 \n.,'?!:;-]/g) || []).length / t.length < 0.05; });
console.log('Sehr saubere Eintraege: ' + clean.length + ' von ' + all.length);
clean.sort((a, b) => render(b.syms).length - render(a.syms).length);
for (const e of clean.slice(0, 3)) {
  console.log('');
  console.log('[' + e.file + '] #' + e.idx);
  const t = render(e.syms);
  for (let i = 0; i < Math.min(t.length, 300); i += 80) console.log('   ' + t.slice(i, i + 80));
}
console.log('');
console.log('=== #0126 (Referenz) ===');
const r126 = all.find(e => e.file === '507' && e.idx === 126);
console.log(render(r126.syms));
