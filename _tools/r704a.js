// r704a.js - 8x12-Font als ASCII-Kunst ausgeben (PROGRAM.004 0x2A7774, 94 Glyphen 12 B)
// Aufruf: node _tools/r704a.js <datei> [firstCode] [lastCode] [dataOffHex]
const fs = require('fs');
const file = process.argv[2] || '_work/PROGRAM004.bin';
const first = process.argv[3] ? parseInt(process.argv[3], 16) : 0x21;
const last = process.argv[4] ? parseInt(process.argv[4], 16) : 0x7e;
const dataOff = process.argv[5] ? parseInt(process.argv[5], 16) : 0x15774; // Datei-Offset der Fontdaten

const buf = fs.readFileSync(file);

for (let code = first; code <= last; code++) {
  const idx = code - 0x21;
  const off = dataOff + idx * 12;
  if (off + 12 > buf.length) break;
  let rows = [];
  for (let y = 0; y < 12; y++) {
    const b = buf[off + y];
    let s = '';
    for (let x = 0; x < 8; x++) s += ((b >> (7 - x)) & 1) ? '#' : '.';
    rows.push(s);
  }
  const ch = (code >= 0x20 && code < 0x7f) ? String.fromCharCode(code) : '?';
  console.log(`--- 0x${code.toString(16)} '${ch}'  (Datei 0x${off.toString(16)})`);
  console.log(rows.join('\n'));
}
