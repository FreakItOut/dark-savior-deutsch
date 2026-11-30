// r182a.js — Round-Trip: dekodieren -> mit denselben Baeumen rekodieren -> Bytes vergleichen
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
  return { m8, m16, bits };
}

// Baum als Pfadliste: symbol -> bitfolge
function buildCodes(R, treeStart) {
  const codes = new Map();
  let p = treeStart, mask = 0x80;
  const rawBits = [];
  // Praefix-Bitstring komplett einlesen, bis alle Blaetter einen Code haben
  function readBit() {
    const b = R.m8(p);
    const v = (b & mask) ? 1 : 0;
    rawBits.push(v);
    mask >>= 1; if (mask === 0) { mask = 0x80; p++; }
    return v;
  }
  let leafIndex = 0, guard = 0;
  function rec(path) {
    if (guard++ > 4096) return;
    const b = readBit();
    if (b === 1) {
      const sym = R.m8(treeStart - 1 - leafIndex) & 0xFF;
      leafIndex++;
      if (!codes.has(sym)) codes.set(sym, path);
      return;
    }
    rec(path.concat([0]));
    rec(path.concat([1]));
  }
  rec([]);
  return codes;
}

function decode(R, dataOff, maxBits) {
  const db = R.bits(dataOff, maxBits);
  let ctx = 0x83; const out = [];
  for (let n = 0; n < 900; n++) {
    const o = R.m16(TB + ctx * 2); if (!o) return { out, err: 'ctx' };
    const ts = TB + o, tb = R.bits(ts, 400);
    let leaf = 0, sym = -1, ok = false;
    for (let g = 0; g < 512; g++) {
      const t = tb.bit(); if (t < 0) break;
      if (t === 1) { sym = R.m8(ts - 1 - leaf) & 0xFF; ok = true; break; }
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

// Rekodieren: Symbolfolge + Endmarke 0x83 mit den vorhandenen Baeumen
function encode(R, syms, maxBits) {
  const out = [];
  let acc = 0, n = 0;
  const put = v => { acc = (acc << 1) | v; if (++n === 8) { out.push(acc & 0xFF); acc = 0; n = 0; } };
  let ctx = 0x83;
  const seq = syms.concat([0x83]);
  const codeCache = new Map();
  for (const s of seq) {
    const o = R.m16(TB + ctx * 2);
    if (!o) return { err: 'ctx' };
    const ts = TB + o;
    let codes = codeCache.get(ctx);
    if (!codes) { codes = buildCodes(R, ts); codeCache.set(ctx, codes); }
    const c = codes.get(s);
    if (!c) return { err: 'kein Code fuer 0x' + s.toString(16) + ' ctx 0x' + ctx.toString(16) };
    for (const b of c) put(b);
    ctx = s;
    if (out.length * 8 > maxBits) break;
  }
  if (n > 0) out.push((acc << (8 - n)) & 0xFF);
  return { out };
}

// Test
const B = EU.readFile('D_SAVIOR/PROGRAM.507');
const R = mk(B);
const bank = B.readUInt32BE(4) - 0x2B9000, ts = B.readUInt16BE(bank);
let o = bank + ts;
let same = 0, diff = 0, errs = 0;
const details = [];
for (let i = 0; i < 200; i++) {
  const L = B[o], dataOff = o + 1;
  const orig = B.slice(dataOff, dataOff + L);
  const d = decode(R, 0x2B9000 + dataOff, L * 8 * 4);
  if (!d.ok) { errs++; o += 1 + L; continue; }
  const e = encode(R, d.out, L * 8 * 4);
  if (e.err) { errs++; details.push('#' + i + ' ' + e.err); o += 1 + L; continue; }
  let eq = e.out.length === L;
  if (eq) for (let k = 0; k < L; k++) if (e.out[k] !== orig[k]) { eq = false; break; }
  if (eq) same++; else { diff++; if (details.length < 6) details.push('#' + i + ' orig=' + orig.toString('hex').slice(0, 24) + ' neu=' + Buffer.from(e.out).toString('hex').slice(0, 24)); }
  o += 1 + L;
}
console.log('Round-Trip (200 Eintraege): identisch=' + same + ', abweichend=' + diff + ', Fehler=' + errs);
for (const x of details) console.log('   ' + x);
