// r169c.js — Kandidaten mit vielen Datenreferenzen dumpen
const fs = require('fs');
const { disasm16 } = require('./sh2dis.js');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const buf = EU.readFile('D_SAVIOR/PROGRAM.004');
const BASE = 0x292000, SZ = buf.length;
const w16 = o => (buf[o] << 8) | buf[o + 1];
const u32 = o => ((buf[o] << 24) | (buf[o + 1] << 16) | (buf[o + 2] << 8) | buf[o + 3]) >>> 0;
const inFile = a => a >= BASE && a < BASE + SZ;
function dis(s, n, label) {
  console.log('=== ' + label + ' file 0x' + s.toString(16) + ' ===');
  for (let o = s; o < s + n; o += 2) {
    if (o + 1 >= SZ) break;
    const w = w16(o), pc = BASE + o;
    let extra = '';
    if ((w & 0xF000) === 0xD000) {
      const t = ((pc + 4) & ~3) + (w & 0xFF) * 4;
      extra = inFile(t) ? '  ; ->0x' + (t - BASE).toString(16) + '=0x' + u32(t - BASE).toString(16).padStart(8, '0') : '  ; ->0x' + t.toString(16);
    } else if ((w & 0xF000) === 0x9000) {
      const t = ((pc + 4) & ~3) + (w & 0xFF) * 2;
      extra = inFile(t) ? '  ; ->0x' + (t - BASE).toString(16) + '=0x' + w16(t - BASE).toString(16) : '';
    }
    console.log('0x' + o.toString(16).padStart(5, '0') + ': ' + w.toString(16).padStart(4, '0') + ' ' + disasm16(w, o, 0) + extra);
  }
}
dis(0x462C, 0x90, 'Kandidat 0x462C (11 Datenrefs)');
dis(0x2234, 0x80, 'Kandidat 0x2234 (4 Datenrefs)');
