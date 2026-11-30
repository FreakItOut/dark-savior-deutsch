// r163a.js — SEGA PRS-Dekompressor (Legacy-Variante) + Test auf Dialogdateien
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

function prsDecompress(src, start, maxOut) {
  let ip = start, out = [], bit = 0, cmd = 0;
  const getByte = () => (ip < src.length ? src[ip++] : -1);
  function getBit() {
    if (bit === 0) { cmd = getByte(); if (cmd < 0) return -1; bit = 8; }
    const b = cmd & 1; cmd >>= 1; bit--; return b;
  }
  while (ip < src.length && out.length < maxOut) {
    let c = getBit(); if (c < 0) break;
    if (c === 1) {
      const v = getByte(); if (v < 0) break;
      out.push(v);
    } else {
      const t = getBit(); if (t < 0) break;
      if (t === 1) {
        const a = getByte(), b = getByte();
        if (a < 0 || b < 0) break;
        let offset = ((b << 8) | a) >> 3;
        let amount = a & 7;
        let start2;
        if (ip < src.length) {
          if (amount === 0) { amount = getByte() + 1; if (amount <= 0) break; }
          else amount += 2;
          start2 = out.length - 0x2000 + offset;
        } else break; // Endmarker
        for (let j = 0; j < amount; j++) {
          out.push(start2 >= 0 && start2 < out.length ? out[start2] : 0);
          start2++;
        }
      } else {
        let amount = 0;
        for (let j = 0; j < 2; j++) { const bb = getBit(); if (bb < 0) { amount = -1; break; } amount = (amount << 1) | bb; }
        if (amount < 0) break;
        const offset = getByte(); if (offset < 0) break;
        amount += 2;
        let start2 = out.length - 0x100 + offset;
        for (let j = 0; j < amount; j++) { out.push(start2 >= 0 && start2 < out.length ? out[start2] : 0); start2++; }
      }
    }
  }
  return Buffer.from(out);
}
const isP = new Uint8Array(256);
for (let c = 0x20; c <= 0x7e; c++) isP[c] = 1;
isP[0x0a] = 1; isP[0x0d] = 1; isP[0x09] = 1;
const isLet = new Uint8Array(256);
for (let c = 0x41; c <= 0x5a; c++) isLet[c] = 1;
for (let c = 0x61; c <= 0x7a; c++) isLet[c] = 1;
function score(b) {
  if (!b.length) return { p: 0, l: 0, n: 0 };
  let p = 0, l = 0;
  for (const c of b) { if (isP[c]) p++; if (isLet[c]) l++; }
  return { p: p / b.length, l: l / b.length, n: b.length };
}
const files = ['507', '508', '509', '514', '515', '517', '505', '506'];
for (const f of files) {
  const b = EU.readFile('D_SAVIOR/PROGRAM.' + f);
  console.log('=== PROGRAM.' + f + ' (' + b.length + ' B) ===');
  const cands = [0, 4, 8, 0x0C, 0xAC, 0x7C];
  // plus alle Zeiger im Kopf
  for (let o = 0; o < 0x80; o += 4) {
    const v = b.readUInt32BE(o);
    if (v >= 0x2B9000 && v < 0x2B9000 + b.length) cands.push(v - 0x2B9000);
  }
  const seen = new Set();
  for (const s of cands.sort((x, y) => x - y)) {
    if (seen.has(s)) continue; seen.add(s);
    const out = prsDecompress(b, s, 0x20000);
    const sc = score(out);
    if (sc.n > 128 && (sc.p > 0.85 || sc.l > 0.4)) {
      console.log('  *** START 0x' + s.toString(16) + ' -> ' + sc.n + ' B, druckbar=' + (100 * sc.p).toFixed(1) + '%, Buchstaben=' + (100 * sc.l).toFixed(1) + '%');
      const txt = out.slice(0, 300).toString('latin1').replace(/[^\x20-\x7e\n]/g, '.');
      for (let i = 0; i < txt.length; i += 100) console.log('      | ' + txt.slice(i, i + 100));
    }
  }
}
