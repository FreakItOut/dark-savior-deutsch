// r179b.js — Skip-Randfall: stale Byte beim Verlassen der Skip-Schleife
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const TREE_BASE = 0x2B75DC;

function makeReader(bankBuf) {
  const MEM = [{ base: 0x292000, buf: P4 }, { base: 0x2B9000, buf: bankBuf }];
  const m8 = a => { for (const m of MEM) if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; return 0; };
  const m16 = a => (m8(a) << 8) | m8(a + 1);
  return { m8, m16 };
}

// Bitleser mit "stale"-Semantik: next() laedt Byte frisch, stale() nutzt zuletzt geladenes
function bitReader(R, addr) {
  let p = addr, mask = 0x80, lastByte = 0;
  return {
    next() { lastByte = R.m8(p); const v = (lastByte & mask) ? 1 : 0; mask >>= 1; if (mask === 0) { mask = 0x80; p++; } return v; },
    stale() { const v = (lastByte & mask) ? 1 : 0; mask >>= 1; if (mask === 0) { mask = 0x80; p++; } return v; }
  };
}

function decode(R, dataOff, maxBits, useStale) {
  const db = bitReader(R, dataOff);
  let ctx = 0x83; const out = [];
  let dbBits = 0;
  const dbNext = () => { if (dbBits++ > maxBits) return -1; return db.next(); };
  for (let n = 0; n < 900; n++) {
    const off = R.m16(TREE_BASE + ctx * 2);
    if (off === 0) return { out, err: 'ctx' };
    const treeStart = TREE_BASE + off;
    const tb = bitReader(R, treeStart);
    let leaf = 0, sym = -1, ok = false, staleNext = false;
    for (let g = 0; g < 512; g++) {
      const t = staleNext ? tb.stale() : tb.next();
      staleNext = false;
      if (t < 0) break;
      if (t === 1) { sym = R.m8(treeStart - 1 - leaf) & 0xFF; ok = true; break; }
      const d = dbNext(); if (d < 0) break;
      if (d === 0) continue;
      let bal = 1;
      while (bal > 0) { const b2 = tb.next(); if (b2 < 0) { bal = 0; break; } if (b2 === 0) bal++; else { bal--; leaf++; } }
      if (useStale) staleNext = true;   // Original testet beim Verlassen das zuletzt geladene Byte
    }
    if (!ok) return { out, err: 'ende' };
    ctx = sym; if (sym === 0x83) return { out, ok: true };
    out.push(sym);
  }
  return { out, err: 'lang' };
}

const isLet = c => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 32 || c === 44 || c === 46 || c === 39 || c === 33 || c === 63;
for (const useStale of [false, true]) {
  let chars = 0, good = 0, okc = 0, tot = 0;
  let sample = null;
  for (const f of ['507', '508', '509', '517']) {
    const B = EU.readFile('D_SAVIOR/PROGRAM.' + f);
    const R = makeReader(B);
    const bank = B.readUInt32BE(4) - 0x2B9000;
    const tsize = B.readUInt16BE(bank);
    let o = bank + tsize;
    for (let i = 0; i < ((tsize - 2) / 2) * 256; i++) {
      const L = B[o];
      const r = decode(R, 0x2B9000 + o + 1, L * 8, useStale);
      if (r.ok) okc++;
      tot++;
      for (const c of r.out) { chars++; if (isLet(c)) good++; }
      if (f === '507' && i === 188) sample = r.out.map(c => (c >= 32 && c < 127) ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}').join('');
      o += 1 + L;
    }
  }
  console.log('useStale=' + useStale + ': Buchstaben ' + (100 * good / chars).toFixed(2) + '%, Terminatoren ' + okc + '/' + tot);
  if (sample) console.log('   #188: ' + sample.slice(0, 150));
}
