// ssdecodeall.js — Der ganze 507-Bytecode: alle lesbaren Saetze
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');
const ops = new Set([0x20, 0x01, 0x41, 0x40, 0x80, 0x81, 0x11, 0x00, 0x02, 0x03, 0x04, 0x05, 0x08, 0x09, 0x0A, 0x0B, 0x0C, 0x0D, 0x0E, 0x0F,
                     0x10, 0x12, 0x13, 0x14, 0x15, 0x16, 0x17, 0x18, 0x19, 0x1A, 0x1B, 0x1C, 0x1D, 0x1E, 0x1F, 0x21, 0x22, 0x23, 0x24, 0x25, 0x26, 0x27, 0x28, 0x29, 0x2A, 0x2B, 0x2C, 0x2D, 0x2E, 0x30, 0x31, 0x32, 0x33, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3A, 0x3B, 0x3C, 0x3D, 0x3E, 0x3F]);
let run = '', start = 0;
const out = [];
for (let i = 0; i < E.length; i++) {
  const b = E[i], n = E[i + 1];
  if (ops.has(b) && n >= 0x20 && n < 0x7F) {
    if (!run) start = i;
    run += String.fromCharCode(n);
    i++;
  } else if (b === 0x2F) {
    if (run.length >= 12) out.push('@0x' + start.toString(16) + ': ' + run);
    run = ''; i += 3;
  } else {
    if (run.length >= 12) out.push('@0x' + start.toString(16) + ': ' + run);
    run = '';
  }
}
if (run.length >= 12) out.push('@0x' + start.toString(16) + ': ' + run);
console.log('Die lesbaren Saetze (>=12): ' + out.length);
for (const o of out.slice(0, 50)) console.log(o);
