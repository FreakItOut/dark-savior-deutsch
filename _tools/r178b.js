// r178b.js — Breitentest: viele Eintraege, Limit = Eintragslaenge
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const BANK = EU.readFile('D_SAVIOR/PROGRAM.507');
const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: BANK }];
function m8(a) { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; }
const m16 = a => (m8(a) << 8) | m8(a + 1);
const TREE_BASE = 0x2B75DC;
function bits(addr, maxBits) {
  let p = addr, mask = 0x80, n = 0;
  return { bit() { if (n++ > maxBits) return -1; const b = m8(p); const v = (b & mask) ? 1 : 0; mask >>= 1; if (mask === 0) { mask = 0x80; p++; } return v; } };
}
function decode(dataOff, maxBits, startCtx, term) {
  const db = bits(dataOff, maxBits);
  let ctx = startCtx; const out = [];
  for (let n = 0; n < 600; n++) {
    const off = m16(TREE_BASE + ctx * 2);
    if (off === 0) return { out, err: 'ctx' };
    const treeStart = TREE_BASE + off;
    const tb = bits(treeStart, 400);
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
    ctx = sym;
    if (sym === term) return { out, ok: true };
    out.push(sym);
  }
  return { out, err: 'lang' };
}
const bank = 0x1FC4;
const entries = [];
{ let o = bank + BANK.readUInt16BE(bank); for (let i = 0; i < 1030; i++) { const L = BANK[o]; entries.push({ i, off: o, len: L }); o += 1 + L; } }
const isP = c => c >= 32 && c <= 126, isLet = c => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 32;
let tot = 0, let_ = 0, okc = 0, ctrl = 0, chars = 0;
const samples = [];
for (const ent of entries.slice(0, 60)) {
  const r = decode(0x2B9000 + ent.off + 1, ent.len * 8, 0x83, 0x83);
  if (r.ok) okc++;
  for (const c of r.out) { chars++; if (isLet(c)) let_++; if (c < 32) ctrl++; }
  tot++;
  if (samples.length < 12 && r.out.length > 12) samples.push('#' + ent.i + ' [' + ent.len + '] ' + (r.ok ? 'OK ' : '') + '"' + r.out.map(c => isP(c) ? String.fromCharCode(c) : (c < 32 ? '·' : '?')).join('') + '"');
}
console.log('Eintraege: ' + tot + ', Terminator gefunden: ' + okc + ', Zeichen: ' + chars + ', Buchstabenanteil: ' + (100 * let_ / chars).toFixed(1) + '%, Steuerzeichen: ' + ctrl);
console.log('');
for (const s of samples) console.log(s);
