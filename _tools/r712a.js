// r712a.js — Weitere 10-Bit-Stringtabellen finden (Suche nach "Warrior"/"Bracelet")
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
function decode10(d, off, bytes) {
  const n = Math.floor(bytes * 8 / 10);
  const out = [];
  let bitPos = 0;
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let b = 0; b < 10; b++) {
      const byte = d[off + (bitPos >> 3)];
      if (byte === undefined) return out;
      v = (v << 1) | ((byte >> (7 - (bitPos & 7))) & 1);
      bitPos++;
    }
    out.push(v);
  }
  return out;
}
const files = ['D_SAVIOR/PROGRAM.004', 'D_SAVIOR/PROGRAM.509', 'D_SAVIOR/PROGRAM.510', 'D_SAVIOR/PROGRAM.511', 'D_SAVIOR/PROGRAM.512', '0BOOT.BIN'];
const WORDS = ['warrior', 'bracelet', 'sword', 'armor', 'shield', 'helmet', 'garian'];
for (const name of files) {
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  let hits = 0;
  for (let p = 0; p + 2 < d.length; p++) {
    const len = d[p];
    if (len < 6 || len > 200) continue;
    const codes = decode10(d, p + 1, len);
    if (codes.length < 6) continue;
    const s = codes.map((c) => (c >= 32 && c < 127 ? String.fromCharCode(c) : '.')).join('').toLowerCase();
    if (WORDS.some((w) => s.includes(w))) {
      console.log(name + ' @0x' + p.toString(16) + ' len=' + len + ': ' + JSON.stringify(codes.map((c) => (c >= 32 && c < 127 ? String.fromCharCode(c) : '[' + c.toString(16) + ']')).join('')));
      if (++hits > 6) break;
    }
  }
  console.log(name + ': ' + hits + ' Treffer');
}
