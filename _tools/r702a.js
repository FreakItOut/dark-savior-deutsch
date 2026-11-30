// r702a.js - Sequentieller Walker fuer [u8 len][10-bit MSB gepackte Codes]-Records
// Aufruf: node _tools/r702a.js <datei> <startOffHex> [bits] [count] [--base=hex]
const fs = require('fs');
const file = process.argv[2];
const start = parseInt(process.argv[3], 16);
const bits = process.argv[4] ? parseInt(process.argv[4], 10) : 10;
const count = process.argv[5] ? parseInt(process.argv[5], 10) : 200;
const baseArg = process.argv.find(a => a.startsWith('--base='));
const base = baseArg ? parseInt(baseArg.slice(7), 16) : 0;

const buf = fs.readFileSync(file);

function decode(pos, byteLen, bits) {
  const n = Math.floor((byteLen * 8) / bits);
  const out = [];
  let bit = (pos + 1) * 8;
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let b = 0; b < bits; b++) {
      const byte = buf[bit >> 3];
      if (byte === undefined) return { codes: out, trunc: true };
      v = (v << 1) | ((byte >> (7 - (bit & 7))) & 1);
      bit++;
    }
    out.push(v);
  }
  return { codes: out };
}

let pos = start;
for (let i = 0; i < count; i++) {
  if (pos >= buf.length) break;
  const len = buf[pos];
  if (len === 0) { console.log(`@0x${pos.toString(16)}  len=0  (Ende?)`); pos++; continue; }
  const { codes, trunc } = decode(pos, len, bits);
  const txt = codes.map(c => c >= 0x20 && c < 0x7f ? String.fromCharCode(c) : `\\x${c.toString(16)}`).join('');
  console.log(`@0x${pos.toString(16).padStart(6,'0')} (RAM 0x${(base+pos).toString(16)}) len=${String(len).padStart(3)} codes=${String(codes.length).padStart(3)} ${trunc?'TRUNC ':''}"${txt}"`);
  pos += 1 + len;
}
