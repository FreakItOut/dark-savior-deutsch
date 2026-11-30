// r178a.js — Decoder nach der aus dem Trace abgeleiteten Semantik
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const BANK = EU.readFile('D_SAVIOR/PROGRAM.507');

const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: BANK }];
function m8(a) {
  for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base];
  return 0;
}
const m16 = a => (m8(a) << 8) | m8(a + 1);
const TREE_BASE = 0x2B75DC;

// Bitzeiger ueber eine Adresse
function makeBits(addr) {
  let p = addr, mask = 0x80;
  return {
    bit() { const b = m8(p); const v = (b & mask) ? 1 : 0; mask >>= 1; if (mask === 0) { mask = 0x80; p++; } return v; },
    get ptr() { return p; }
  };
}

function decodeMessage(dataOff, startCtx, term, maxSym) {
  const db = makeBits(dataOff);
  let ctx = startCtx;
  const out = [];
  for (let n = 0; n < maxSym; n++) {
    const off = m16(TREE_BASE + ctx * 2);
    if (off === 0) return { out, err: 'ctx 0x' + ctx.toString(16) };
    const treeStart = TREE_BASE + off;
    const tb = makeBits(treeStart);
    let leafIndex = 0, sym = -1;
    for (let guard = 0; guard < 512; guard++) {
      if (tb.bit() === 1) {                       // Blatt
        sym = m8(treeStart - 1 - leafIndex) & 0xFF;
        break;
      }
      // innerer Knoten: Datenbit
      if (db.bit() === 0) continue;               // linkes Kind -> naechstes Baum-Bit
      // rechtes Kind: linken Teilbaum ueberspringen
      let bal = 1;
      while (bal > 0) {
        if (tb.bit() === 0) bal++;
        else { bal--; leafIndex++; }
      }
    }
    if (sym < 0) return { out, err: 'kein Blatt' };
    ctx = sym;
    if (sym === term) return { out, ok: true };
    out.push(sym);
  }
  return { out, err: 'zu lang' };
}

// Eintraege
const bank = 0x1FC4;
const entries = [];
{
  let o = bank + BANK.readUInt16BE(bank);
  for (let i = 0; i < 1030; i++) { const L = BANK[o]; entries.push({ i, off: o, len: L }); o += 1 + L; }
}
const isP = c => c >= 32 && c <= 126;
console.log('=== Test: erster Eintrag ===');
const r0 = decodeMessage(0x2BAFCF, 0x83, 0x83, 300);
console.log((r0.err || 'OK') + ' | ' + r0.out.length + ' Symbole');
console.log('  "' + r0.out.map(c => isP(c) ? String.fromCharCode(c) : '.').join('') + '"');
console.log('');
console.log('=== Erste 6 Eintraege ===');
for (const ent of entries.slice(0, 6)) {
  const r = decodeMessage(0x2B9000 + ent.off + 1, 0x83, 0x83, 300);
  const txt = r.out.map(c => isP(c) ? String.fromCharCode(c) : '.').join('');
  console.log('  #' + ent.i + ' len=' + ent.len + ' ' + (r.err || 'OK') + ' (' + r.out.length + ') "' + txt.slice(0, 70) + '"');
}
