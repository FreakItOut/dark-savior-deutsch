// r169b.js — Kandidat 0x8B70 vollstaendig, mit aufgeloesten Literal-Pools
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const buf = EU.readFile('D_SAVIOR/PROGRAM.004');
const BASE = 0x292000, SZ = buf.length;
const w16 = o => (buf[o] << 8) | buf[o + 1];
const u32 = o => ((buf[o] << 24) | (buf[o + 1] << 16) | (buf[o + 2] << 8) | buf[o + 3]) >>> 0;
const inFile = a => a >= BASE && a < BASE + SZ;

function dis(s, n) {
  for (let o = s; o < s + n; o += 2) {
    const w = w16(o), pc = BASE + o;
    let extra = '';
    if ((w & 0xF000) === 0xD000) {           // MOV.L @(disp,PC)
      const t = ((pc + 4) & ~3) + (w & 0xFF) * 4;
      if (inFile(t)) extra = '   ; -> 0x' + (t - BASE).toString(16) + ' = 0x' + u32(t - BASE).toString(16).padStart(8, '0');
      else extra = '   ; -> 0x' + t.toString(16) + ' (extern)';
    } else if ((w & 0xF000) === 0x9000) {
      const t = ((pc + 4) & ~3) + (w & 0xFF) * 2;
      if (inFile(t)) extra = '   ; -> 0x' + (t - BASE).toString(16) + ' = 0x' + w16(t - BASE).toString(16);
    }
    console.log('0x' + o.toString(16).padStart(5, '0') + ': ' + w.toString(16).padStart(4, '0') + '  ' + disasm16(w, o, 0) + extra);
  }
}
console.log('=== func 0x8B70 - 0x8E20 ===');
dis(0x8B70, 0x2B0);
console.log('');
console.log('=== Bereich 0x8E20-0x8E80 (danach?) ===');
dis(0x8E20, 0x60);
