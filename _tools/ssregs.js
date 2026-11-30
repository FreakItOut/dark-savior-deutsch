// ssregs.js — Die VDP2-Register = am Block-ANFANG: der Layer-Setup!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const VDP2 = 0x1c7bd6;

// Die Register (die u16-Werte, die Register-Nummer = der Offset/2)
console.log('=== Die VDP2-Register (die ersten 0x124 B = 146 Werte) ===');
for (let k = 0; k < 0x124; k += 16) {
  const regNum = k / 2;
  let h = '';
  for (let j = k; j < k + 16 && j < 0x124; j += 2) {
    const v = ss[VDP2 + j] | (ss[VDP2 + j + 1] << 8);
    h += v.toString(16).padStart(4, '0') + ' ';
  }
  console.log('  r' + regNum.toString().padStart(3) + ' (0x' + regNum.toString(16).padStart(3, '0') + '): ' + h);
}

// Die bekannte Register-Bedeutung (die Saturn-VDP2):
// r0x00 = BGON, r0x02 = MZCTL, r0x0A = RAMCTL? (die Reihenfolge = die HW-Adresse/2)
// 0x10 = CHCTLA, 0x12 = CHCTLB, 0x1C = MPOFN, 0x1E = MPOFR, 0x20 = K0ON...
// 0x40 = BETA? — die genaue HW-Map: die Regs = @0x25FF0000+addr*2? hmm.
// yabause = die Reihenfolge = die HW: 0x00 BGON, 0x02 MZCTL, 0x04 SFSEL, 0x06 SFCODE,
// 0x08 CHCTLA?? hmm — NEIN: die echte Map: BGON=0x00, MZCTL=0x02, SFSEL=0x04, SFCODE=0x06,
// CHCTLA=0x08, CHCTLB=0x0A, BGSCX1?? hmm...
console.log('\n=== Die Kandidaten-Deutung: ===');
const rd = k => ss[VDP2 + k] | (ss[VDP2 + k + 1] << 8);
console.log('  BGON (0x00): 0x' + rd(0).toString(16));
console.log('  CHCTLA (0x08): 0x' + rd(8).toString(16) + ' (die Char-Größen NBG0/1)');
console.log('  CHCTLB (0x0A): 0x' + rd(0xA).toString(16));
console.log('  MPOFN (0x0E): 0x' + rd(0xE).toString(16) + ' (die Map-Basen NBG0-3)');
console.log('  MPOFR (0x10): 0x' + rd(0x10).toString(16));
console.log('  MPOFN2 (0x0C?): 0x' + rd(0xC).toString(16));
// Die Map-Basis-Auflösung (MPOFN: die Bits = die VRAM-Offset/0x2000):
for (const [name, v] of [['MPOFN', rd(0xE)], ['MPOFR', rd(0x10)]]) {
  console.log('  ' + name + '=0x' + v.toString(16) + ':');
  console.log('    NBG0-A: 0x' + ((v & 7) * 0x2000).toString(16) + '  NBG0-B: 0x' + (((v >> 3) & 7) * 0x2000).toString(16));
  console.log('    NBG1-A: 0x' + (((v >> 6) & 7) * 0x2000).toString(16) + '  NBG1-B: 0x' + (((v >> 9) & 7) * 0x2000).toString(16));
}
