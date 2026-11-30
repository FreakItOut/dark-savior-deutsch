// ssdecodeascii.js — Der 507-Bytecode block 0xE00-0x1B00 mit ASCII-Codes
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');

// Die Chars sammeln: die Bytes nach 0x20/0x01/0x41/0x40/0x80/0x81 (1-Byte-Ops)
const ops = new Set([0x20, 0x01, 0x41, 0x40, 0x80, 0x81, 0x11, 0x00, 0x02, 0x03, 0x04, 0x05, 0x08, 0x09, 0x0A, 0x0B, 0x0C, 0x0D, 0x0E, 0x0F]);
const lines = [];
let cur = '';
for (let i = 0xE00; i < 0x1B00 && i + 1 < E.length; i++) {
  const b = E[i], n = E[i + 1];
  if (ops.has(b) && n <= 0x9F) {
    cur += (n >= 0x20 && n < 0x7F) ? String.fromCharCode(n) : '<' + n.toString(16) + '>';
    i++;
  } else if (b === 0x2F) {
    cur += '{2F:' + E[i + 1].toString(16) + ' ' + E[i + 2].toString(16) + ' ' + E[i + 3].toString(16) + '}';
    i += 3;
  } else {
    cur += '·';
  }
  if (cur.length > 200) { lines.push(cur); cur = ''; }
}
if (cur) lines.push(cur);
console.log('Der Bytecode-ASCII (0xE00-0x1B00):');
for (const l of lines.slice(0, 20)) console.log(l);
