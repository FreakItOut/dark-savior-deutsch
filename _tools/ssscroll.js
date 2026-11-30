// ssscroll.js — Die Scroll-Register des State-1 + die 0x3E000/0x3F000-Maps
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const V2D = 0x1c7bd6;   // die Register (die ersten 0x124 B)
const VRAM = 0x1c7cfa;
const r16 = k => ss[V2D + k] | (ss[V2D + k + 1] << 8);
const r32 = k => ss.readUInt32LE(V2D + k);

console.log('=== Die Scroll-Zoom-Register (per retroreversing-Layout) ===');
console.log('SCXIN0 = 0x' + r16(0x70).toString(16) + ' SCXDN0 = 0x' + r16(0x72).toString(16));
console.log('SCYIN0 = 0x' + r16(0x74).toString(16) + ' SCYDN0 = 0x' + r16(0x76).toString(16));
console.log('ZMXN0 = 0x' + r32(0x78).toString(16) + ' ZMYN0 = 0x' + r32(0x7C).toString(16));
console.log('SCXIN1 = 0x' + r16(0x80).toString(16) + ' SCYIN1 = 0x' + r16(0x84).toString(16));
console.log('MPOFN = 0x' + r16(0x3C).toString(16) + ' MPOFR = 0x' + r16(0x3E).toString(16));
console.log('PLSZ  = 0x' + r16(0x3A).toString(16));
console.log('MPABN0 = 0x' + r16(0x40).toString(16) + ' MPABN1 = 0x' + r16(0x44).toString(16));
console.log('MPABRA = 0x' + r16(0x50).toString(16) + ' MPEFRA = 0x' + r16(0x54).toString(16));
console.log('BGON = 0x' + r16(0x20).toString(16) + ' PNCN0 = 0x' + r16(0x30).toString(16) + ' PNCN1 = 0x' + r16(0x32).toString(16));

// Die Maps @0x3E000 und 0x3F000 (die 0x1000-Unit-Hypothese)
for (const base of [0x3E000, 0x3F000]) {
  console.log('\n=== Die Map @VRAM+0x' + base.toString(16) + ' (die 32x32-Zellen, die Nicht-Null-Zeilen) ===');
  for (let r = 0; r < 32; r++) {
    let cells = [], any = false;
    for (let c = 0; c < 32; c++) {
      const o = VRAM + base + (r * 32 + c) * 2;
      const v = ss[o] | (ss[o + 1] << 8);
      cells.push(v); if (v) any = true;
    }
    if (!any) continue;
    console.log('r' + String(r).padStart(2) + ': ' + cells.map(v => v.toString(16).padStart(4, '0')).join(' '));
  }
}
