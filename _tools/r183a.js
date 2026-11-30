// r183a.js — Symbol-Round-Trip: neu kodieren -> wieder dekodieren -> Symbole vergleichen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const TB = 0x2B75DC;
function mkBuf(B) {
  const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: B }];
  return a => { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; };
}
// generischer Decoder/Kodierer auf beliebigem Speicher (fuer Re-Encode-Test)
function makeCodec(m8) {
  const m16 = a => (m8(a) << 8) | m8(a + 1);
  function bitReader(a) { let p = a, k = 0x80; return { bit() { const b = m8(p); const v = (b & k) ? 1 : 0; k >>= 1; if (k === 0) { k = 0x80; p++; } return v; } }; }
  function decode(dataOff, maxBits) {
    const db = bitReader(dataOff); let ctx = 0x83, used = 0; const out = [];
    for (let n = 0; n < 900; n++) {
      const o = m16(TB + ctx * 2); if (!o) return { out, err: 'ctx', used };
      const ts = TB + o, tb = bitReader(ts);
      let leaf = 0, sym = -1, ok = false;
      for (let g = 0; g < 512; g++) {
        const t = tb.bit(); used++; if (used > maxBits) return { out, err: 'bits', used };
        if (t === 1) { sym = m8(ts - 1 - leaf) & 0xFF; ok = true; break; }
        const d = db.bit(); used++; if (used > maxBits) return { out, err: 'bits', used };
        if (d === 0) continue;
        let bal = 1;
        while (bal > 0) { const b2 = tb.bit(); used++; if (used > maxBits) return { out, err: 'bits', used }; if (b2 === 0) bal++; else { bal--; leaf++; } }
      }
      if (!ok) return { out, err: 'ende', used };
      ctx = sym; if (sym === 0x83) return { out, ok: true, used };
      out.push(sym);
    }
    return { out, err: 'lang', used };
  }
  const codeCache = new Map();
  function codesFor(ts) {
    let p = ts, k = 0x80;
    const readBit = () => { const b = m8(p); const v = (b & k) ? 1 : 0; k >>= 1; if (k === 0) { k = 0x80; p++; } return v; };
    const map = new Map(); let leaf = 0, guard = 0;
    (function rec(path) {
      if (guard++ > 4096) return;
      if (readBit() === 1) {
        const sym = m8(ts - 1 - leaf) & 0xFF; leaf++;
        if (!map.has(sym)) map.set(sym, path);
        return;
      }
      rec(path.concat([0])); rec(path.concat([1]));
    })([]);
    return map;
  }
  function encode(syms, maxBytes) {
    const out = []; let acc = 0, n = 0;
    const put = v => { acc = (acc << 1) | v; if (++n === 8) { out.push(acc & 0xFF); acc = 0; n = 0; } };
    let ctx = 0x83;
    for (const s of syms.concat([0x83])) {
      const o = m16(TB + ctx * 2); if (!o) return { err: 'ctx' };
      const ts = TB + o;
      let c = codeCache.get(ctx);
      if (!c) { c = codesFor(ts); codeCache.set(ctx, c); }
      const code = c.get(s);
      if (!code) return { err: 'nocode 0x' + s.toString(16) };
      for (const b of code) put(b);
      ctx = s;
      if (out.length > maxBytes) return { err: 'tooLong' };
    }
    if (n > 0) out.push((acc << (8 - n)) & 0xFF);
    return { out };
  }
  return { decode, encode };
}

const B = EU.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(mkBuf(B));
const bank = B.readUInt32BE(4) - 0x2B9000, ts = B.readUInt16BE(bank);
let o = bank + ts;
let sym = 0, bad = 0, err = 0, lenOk = 0;
const ex = [];
for (let i = 0; i < 300; i++) {
  const L = B[o], dataOff = 0x2B9000 + o + 1;
  const d = k.decode(dataOff, L * 8 * 8);
  if (!d.ok) { err++; o += 1 + L; continue; }
  const e = k.encode(d.out, 255);
  if (e.err) { err++; if (ex.length < 5) ex.push('#' + i + ' ' + e.err); o += 1 + L; continue; }
  // Re-Encode in temporaeren Puffer schreiben und dekodieren
  const TMP = [];
  for (let z = 0; z < e.out.length; z++) TMP.push(e.out[z]);
  const tmpBase = 0x2E0000;
  const m8 = a => {
    for (const m of [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: B }]) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base];
    if (a >= tmpBase && a < tmpBase + TMP.length) return TMP[a - tmpBase];
    return 0;
  };
  const k2 = makeCodec(m8);
  const d2 = k2.decode(tmpBase, e.out.length * 8 * 8);
  const same = d2.ok && d2.out.length === d.out.length && d2.out.every((v, j) => v === d.out[j]);
  if (same) sym++; else { bad++; if (ex.length < 5) ex.push('#' + i + ' orig=' + d.out.length + ' neu=' + (d2.out ? d2.out.length : '-') + ' ' + (d2.err || '')); }
  if (e.out.length <= 255) lenOk++;
  o += 1 + L;
}
console.log('300 Eintraege: Symbol-Round-Trip identisch=' + sym + ', abweichend=' + bad + ', Fehler=' + err + ', Laenge<=255: ' + lenOk);
for (const x of ex) console.log('   ' + x);
