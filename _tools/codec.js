// codec.js — Dark Savior Textcodec (korrigierte Speicherkarte: Bank hat Vorrang!)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');

const PROGRAM_BASE = 0x292000;
const BANK_BASE = 0x2B9000;
const TREE_BASE = 0x2B75DC;

function loadDisc(p) {
  const EU = makeFsm(fs.readFileSync(p || 'Original_CD/Dark Savior (Europe) (Track 1).bin'));
  return {
    program: EU.readFile('D_SAVIOR/PROGRAM.004'),
    file: n => EU.readFile('D_SAVIOR/PROGRAM.' + n),
    fs: EU
  };
}

function makeCodec(program, bank, opts) {
  opts = opts || {};
  const bankBase = opts.bankBase === undefined ? BANK_BASE : opts.bankBase;
  const programBase = opts.programBase === undefined ? PROGRAM_BASE : opts.programBase;
  const treeBase = opts.treeBase === undefined ? TREE_BASE : opts.treeBase;
  // WICHTIG: geladene Bank ueberschreibt das Programm-Image
  const m8 = a => {
    if (a >= bankBase && a < bankBase + bank.length) return bank[a - bankBase];
    if (a >= programBase && a < programBase + program.length) return program[a - programBase];
    return 0;
  };
  const m16 = a => (m8(a) << 8) | m8(a + 1);

  function decode(dataOff, budgetBits, startCtx) {
    let dp = dataOff, dk = 0x80, used = 0, ctx = startCtx === undefined ? 0x83 : startCtx;
    const out = [];
    for (let n = 0; n < 8000 && used < budgetBits; n++) {
      const off = m16(treeBase + ctx * 2);
      if (!off) return { out, err: 'ctx', used };
      const ts = treeBase + off;
      let tp = ts, tk = 0x80, leaf = 0, sym = -1, guard = 0;
      for (;;) {
        if (guard++ > 4000) return { out, err: 'loop', used };
        const t = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (t === 1) { sym = m8(ts - 1 - leaf) & 0xFF; break; }
        const d = (m8(dp) & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
        if (++used > budgetBits) return { out, err: 'budget', used };
        if (d === 0) continue;
        let bal = 1;
        while (bal > 0) {
          const b2 = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
          if (b2 === 0) bal++; else { bal--; leaf++; }
        }
      }
      if (sym < 0) return { out, err: 'sym', used };
      out.push(sym);
      // 0x83 ist der Terminator; danach folgt nur Null-Padding
      if (sym === 0x83) return { out, used, err: null };
      ctx = sym;
    }
    return { out, used, err: used >= budgetBits ? 'budget' : 'lang' };
  }

  // Eintragsliste eines Bankfiles
  function entries(buf) {
    const bankOff = buf.readUInt32BE(4) - bankBase;
    const tsize = buf.readUInt16BE(bankOff);
    const ngroups = (tsize - 2) / 2;
    let o = bankOff + tsize;
    const list = [];
    for (let g = 0; g < ngroups; g++) for (let i = 0; i < 256; i++) {
      const L = buf[o];
      list.push({ idx: g * 256 + i, lenByteOff: o, off: o + 1, len: L });
      o += 1 + L;
    }
    return list;
  }

  // Baum als Code-Map (Symbol -> Bitpfad) fuer den Encoder
  function treeCodes(ctx) {
    const off = m16(treeBase + ctx * 2);
    if (!off) return null;
    const ts = treeBase + off;
    let p = ts, k = 0x80;
    const readBit = () => { const b = m8(p); const v = (b & k) ? 1 : 0; k >>= 1; if (k === 0) { k = 0x80; p++; } return v; };
    const map = new Map();
    let leaf = 0, guard = 0;
    (function rec(path) {
      if (guard++ > 8192) return;
      if (readBit() === 1) {
        const sym = m8(ts - 1 - leaf) & 0xFF; leaf++;
        if (!map.has(sym)) map.set(sym, path);
        return;
      }
      rec(path.concat([0])); rec(path.concat([1]));
    })([]);
    return map;
  }

  function encode(syms, ctx0) {
    const out = [];
    let acc = 0, n = 0;
    const put = v => { acc = (acc << 1) | v; if (++n === 8) { out.push(acc & 0xFF); acc = 0; n = 0; } };
    let ctx = ctx0 === undefined ? 0x83 : ctx0;
    // Der Decoder liefert die abschliessende 0x83 mit -> nicht doppelt anhaengen
    const seq = (syms.length && syms[syms.length - 1] === 0x83) ? syms : syms.concat([0x83]);
    for (const s of seq) {
      const codes = treeCodes(ctx);
      if (!codes) return { err: 'ctx 0x' + ctx.toString(16) };
      const c = codes.get(s);
      if (!c) return { err: 'kein Code 0x' + s.toString(16) + ' in ctx 0x' + ctx.toString(16) };
      for (const b of c) put(b);
      ctx = s === 0x83 ? 0x83 : s;
    }
    if (n > 0) out.push((acc << (8 - n)) & 0xFF);
    return { out };
  }

  return { m8, m16, decode, entries, treeCodes, encode, treeBase };
}

const CH = { 0x38: '.', 0x36: ',', 0x31: "'", 0x2B: '?' };
function render(syms) {
  let s = '';
  for (let i = 0; i < syms.length; i++) {
    const c = syms[i];
    if (c === 0x00) { s += '\n'; continue; }
    if (c === 0x02 && syms[i + 1] === 0x07) { s += '\n--- Seite ---\n'; i++; continue; }
    if (c === 0x06) { s += '{NAME:' + (syms[i + 1] !== undefined ? syms[i + 1].toString(16) : '?') + '}'; i++; continue; }
    if (c === 0x83) { s += '{SEG}'; continue; }
    if (c < 0x20) { s += '{' + c.toString(16).padStart(2, '0') + '}'; continue; }
    s += CH[c] || String.fromCharCode(c);
  }
  return s;
}
function raw(syms) {
  return syms.map(c => c >= 32 && c < 127 ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join('');
}

module.exports = { loadDisc, makeCodec, render, raw, CH, PROGRAM_BASE, BANK_BASE, TREE_BASE };
