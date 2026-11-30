// r700a.js - Hexdump + Pointer-Auflösung in Programmdateien (RAM-Adresse = Datei + Basis)
// Aufruf: node _tools/r700a.js <datei> <ramAddrHex> [len] [--ptr]
const fs = require('fs');
const path = require('path');

const file = process.argv[2];
const addr = parseInt(process.argv[3], 16);
let len = process.argv[4] ? parseInt(process.argv[4], 16) : 0x80;
const wantPtr = process.argv.includes('--ptr');
// Basis automatisch: für PROGRAM.004 = 0x292000
const baseArg = process.argv.find(a => a.startsWith('--base='));
const base = baseArg ? parseInt(baseArg.slice(7), 16) : 0x292000;

const buf = fs.readFileSync(file);
const off = addr - base;
console.log(`# ${path.basename(file)}  RAM 0x${addr.toString(16)}  Datei-Offset 0x${off.toString(16)}  len 0x${len.toString(16)}`);

function asc(b) { return b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : '.'; }

for (let r = 0; r < len; r += 16) {
  const a = off + r;
  if (a < 0 || a >= buf.length) break;
  const chunk = buf.slice(a, Math.min(a + 16, buf.length));
  const hex = [...chunk].map(b => b.toString(16).padStart(2, '0')).join(' ');
  console.log(`${(addr + r).toString(16).padStart(8, '0')}  ${hex.padEnd(48)}  ${[...chunk].map(asc).join('')}`);
}

if (wantPtr) {
  console.log('\n# 4-Byte-Pointer (BE) in diesem Bereich:');
  for (let r = 0; r + 4 <= len; r += 4) {
    const a = off + r;
    if (a + 4 > buf.length) break;
    const v = buf.readUInt32BE(a);
    if (v >= 0x292000 && v <= 0x2E4000) {
      console.log(`  @0x${(addr + r).toString(16).padStart(8, '0')} = 0x${v.toString(16)}   (Datei 0x${(v - base).toString(16)})`);
    }
  }
}
