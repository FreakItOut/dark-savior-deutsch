// r701a.js - Suche nach laengen-praefixierten Bit-gepackten Textstreams
//   Container: [u8 byteLen][byteLen Bytes]  -> floor(byteLen*8/bits) Codes, MSB-first
// Aufruf: node _tools/r701a.js <datei> [bits] [--base=hex] [--min=3] [--maxlen=0x60]
const fs = require('fs');
const path = require('path');

const file = process.argv[2];
const bitsArg = process.argv.find(a => /^\d+$/.test(a));
const bits = bitsArg ? parseInt(bitsArg, 10) : 10;
const baseArg = process.argv.find(a => a.startsWith('--base='));
const base = baseArg ? parseInt(baseArg.slice(7), 16) : 0;
const minArg = process.argv.find(a => a.startsWith('--min='));
const minCodes = minArg ? parseInt(minArg.slice(6), 10) : 3;
const maxArg = process.argv.find(a => a.startsWith('--maxlen='));
const maxLen = maxArg ? parseInt(maxArg.slice(9), 16) : 0x60;

const buf = fs.readFileSync(file);

function decodeAt(off, byteLen, bits) {
  const n = Math.floor((byteLen * 8) / bits);
  const out = [];
  let bitPos = (off + 1) * 8;
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let b = 0; b < bits; b++) {
      const byte = buf[(bitPos >> 3)];
      if (byte === undefined) return { codes: out, truncated: true };
      const bit = (byte >> (7 - (bitPos & 7))) & 1;
      v = (v << 1) | bit;
      bitPos++;
    }
    out.push(v);
  }
  return { codes: out };
}

const isPrint = c => c >= 0x21 && c <= 0x7e;
const hits = [];
for (let o = 0; o + 2 < buf.length; o++) {
  const len = buf[o];
  if (len < 2 || len > maxLen || o + 1 + len > buf.length) continue;
  const r = decodeAt(o, len, bits);
  const cs = r.codes;
  if (cs.length < minCodes) continue;
  let printable = 0, spaces = 0, ctrl = 0;
  for (const c of cs) {
    if (isPrint(c)) printable++;
    if (c === 0x20 || c === 0x21 - 1) spaces++;
    if (c < 0x21) ctrl++;
  }
  if (printable < cs.length - 1) continue;   // hoechstens 1 Nicht-Druckzeichen
  if (ctrl > 1) continue;
  const text = cs.map(c => isPrint(c) ? String.fromCharCode(c) : `<${c.toString(16)}>`).join('');
  // Plausibilitaet: mind. 2 Buchstaben und ein Leerzeichen ODER >= 5 Buchstaben
  const letters = cs.filter(c => /[A-Za-z]/.test(String.fromCharCode(c))).length;
  if (letters < 2) continue;
  if (!(spaces >= 1 || letters >= 5)) continue;
  hits.push({ o, len, n: cs.length, text });
}

console.log(`# ${path.basename(file)}  bits=${bits}  Kandidaten=${hits.length}`);
for (const h of hits) {
  console.log(`@0x${(h.o).toString(16).padStart(6, '0')} (RAM 0x${(base + h.o).toString(16)})  byteLen=${h.len}  codes=${h.n}  "${h.text}"`);
}
