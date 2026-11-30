// r707a.js - Literal-Scan: welche 4-Byte-Werte (BE) im Code zeigen in einen RAM-Bereich?
// Aufruf: node _tools/r707a.js <ramLoHex> <ramHiHex> [datei]
const fs = require('fs');
const BASE = 0x292000;
const lo = parseInt(process.argv[2], 16);
const hi = parseInt(process.argv[3], 16);
const file = process.argv[4] || '_work/PROGRAM004.bin';
const b = fs.readFileSync(file);
const codeEnd = 0x2A6F84 - BASE;   // Code-Ende laut Ghidra
let n = 0;
for (let i = 0; i + 4 <= codeEnd; i += 2) {   // SH-2-Literale sind 4-Byte-aligned, hier 2er-Raster
  const v = b.readUInt32BE(i);
  if (v >= lo && v <= hi) {
    console.log(`Datei 0x${i.toString(16)} (RAM 0x${(BASE + i).toString(16)}) = 0x${v.toString(16)}`);
    n++;
  }
}
console.log(`Treffer: ${n}  (Bereich 0x${lo.toString(16)}..0x${hi.toString(16)})`);
