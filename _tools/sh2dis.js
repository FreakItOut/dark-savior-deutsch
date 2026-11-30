// sh2dis.js — Ein minimaler SH2-Disassembler (die Kern-Opcode-Abdeckung)
// Usage: node sh2dis.js <file> <offset> <length> [base]
// Dekodiert die 16-Bit-Instruktionen; die PC-relativen = mit dem baseAddress

function disasm16(word, pc, base) {
  const hi = (word >> 12) & 15;
  const n = (word >> 8) & 15, m = (word >> 4) & 15;
  const low = word & 15, low8 = word & 255, low12 = word & 4095;
  const Rn = 'R' + n, Rm = 'R' + m;
  const disp8 = (low8 >= 128) ? low8 - 256 : low8;
  const target12 = pc + 4 + low12 * 2;
  const target8 = pc + 4 + disp8 * 2;
  switch (hi) {
    case 0:
      if (word === 0x0009) return 'NOP';
      if (word === 0x001b) return 'SLEEP';
      if (word === 0x002b) return 'RTE';
      if (word === 0x000b) return 'RTS';
      if (word === 0x0018) return 'SETT';
      if (word === 0x0008) return 'CLRT';
      if (word === 0x0038) return 'LDTLB';
      if (word === 0x0028) return 'CLRMAC';
      if ((word & 0xfdff) === 0x000a) return 'STS ' + (m === 0 ? 'SPR,M' : m === 1 ? 'GBR,M' : m === 2 ? 'VBR,M' : m === 3 ? 'SSR,M' : m === 4 ? 'SPC,M' : '?') + ' → ' + Rn;
      if ((word & 0xf0ff) === 0x001a) return 'STS ' + Rm + ',MACH';
      if ((word & 0xf0ff) === 0x002a) return 'STS ' + Rm + ',MACL';
      if ((word & 0xf0ff) === 0x0022) return 'STS.L ' + Rm + ',@-R' + n;
      if ((word & 0x0f00) === 0x0000) {
        const dm = (word >> 4) & 15;
        if ((word & 0x00ff) === 0x000a) return 'STS MACH,' + Rn;
        if ((word & 0x00ff) === 0x001a) return 'STS MACL,' + Rn;
        if ((word & 0x00ff) === 0x0002) return 'STS PR,' + Rn;
      }
      // MOV.B/W/L R0,@(disp,Rn) - die Cxxx-Varianten sind woanders
      if ((word & 0x0f00) === 0x0400) return 'MOV.B R0,@(R0,' + Rm + ')';
      if ((word & 0x0f00) === 0x0500) return 'MOV.W R0,@(R0,' + Rm + ')';
      if ((word & 0x0f00) === 0x0600) return 'MOV.L R0,@(R0,' + Rm + ')';
      if ((word & 0x0f00) === 0x0700) return 'MOV.B @(R0,' + Rm + '),R0';
      if ((word & 0x0f00) === 0x0800) return 'MOV.W @(R0,' + Rm + '),R0';
      if ((word & 0x0f00) === 0x0900) return 'MOV.L @(R0,' + Rm + '),R0';
      if ((word & 0x0f00) === 0x0c00) return 'MOV.B R0,@(disp,Rm)'; // Cxxx moviert
      return '.word ' + word.toString(16);
    case 1: return 'MOV.L ' + Rm + ',@(' + ((word >> 4) & 15) * 4 + ',' + Rn + ')';
    case 2: {
      const sub = low & 15;
      if (sub === 0) return 'MOV.B ' + Rm + ',@' + Rn;
      if (sub === 1) return 'MOV.W ' + Rm + ',@' + Rn;
      if (sub === 2) return 'MOV.L ' + Rm + ',@' + Rn;
      if (sub === 4) return 'MOV.B ' + Rm + ',@-R' + n;
      if (sub === 5) return 'MOV.W ' + Rm + ',@-R' + n;
      if (sub === 6) return 'MOV.L ' + Rm + ',@-R' + n;
      if (sub === 7) return 'DIV0S ' + Rm + ',' + Rn;
      if (sub === 8) return 'TST ' + Rm + ',' + Rn;
      if (sub === 9) return 'AND ' + Rm + ',' + Rn;
      if (sub === 10) return 'XOR ' + Rm + ',' + Rn;
      if (sub === 11) return 'OR ' + Rm + ',' + Rn;
      if (sub === 12) return 'CMP/STR ' + Rm + ',' + Rn;
      if (sub === 13) return 'XTRCT ' + Rm + ',' + Rn;
      if (sub === 14) return 'MULU.W ' + Rm + ',' + Rn;
      if (sub === 15) return 'MULS.W ' + Rm + ',' + Rn;
      return '.word ' + word.toString(16);
    }
    case 3: {
      const sub = low & 15;
      const names = ['CMP/EQ', '', 'CMP/HS', 'CMP/GE', 'DIV1', '', 'CMP/HI', 'CMP/GT', '', '', 'SUB', '', 'SUBC', 'SUBV', 'ADD', 'ADDC'];
      const names2 = { 0: 'CMP/EQ', 2: 'CMP/HS', 3: 'CMP/GE', 4: 'DIV1', 6: 'CMP/HI', 7: 'CMP/GT', 10: 'SUB', 12: 'SUBC', 13: 'SUBV', 14: 'ADD', 15: 'ADDC' };
      if (names2[sub]) return names2[sub] + ' ' + Rm + ',' + Rn;
      if (sub === 8 && m === 15) return 'EXTS.B ' + Rn;
      return '.word ' + word.toString(16);
    }
    case 4: {
      const sub = low & 15;
      const m2 = (word >> 4) & 15;
      if (word === 0x4020) return 'SHAL ' + Rn;
      if (word === 0x4021) return 'SHAR ' + Rn;
      if (word === 0x4000) return 'SHLL ' + Rn;
      if (word === 0x4001) return 'SHLR ' + Rn;
      if (word === 0x4008) return 'SHLL2 ' + Rn;
      if (word === 0x4009) return 'SHLR2 ' + Rn;
      if (word === 0x4018) return 'SHLL8 ' + Rn;
      if (word === 0x4019) return 'SHLR8 ' + Rn;
      if (word === 0x4010) return 'DT ' + Rn;
      if (word === 0x4004) return 'ROT.L ' + Rn;
      if (word === 0x4005) return 'ROT.R ' + Rn;
      if (word === 0x4024) return 'ROT.CL ' + Rn;
      if (word === 0x4025) return 'ROT.CR ' + Rn;
      if (word === 0x400b) return 'JSR @' + Rn;
      if (word === 0x4000 + 0x2b) return 'JMP @' + Rn;
      if ((word & 0x00ff) === 0x000b) return 'JSR @' + Rn;
      if ((word & 0x00ff) === 0x002b) return 'JMP @' + Rn;
      if (sub === 15 && m2 === 0) return 'LDS ' + Rn + ',PR';
      if (sub === 6 && m2 === 0) return 'LDS.L @' + Rn + '+,PR';
      if (sub === 14) return 'MAC.L @' + Rm + '+,@' + Rn + '+';
      if (sub === 15) return 'MAC.W @' + Rm + '+,@' + Rn + '+';
      if (sub === 7) return 'LDC ' + Rn + ',SR';
      if (sub === 6 && m2 === 14) return 'LDC.L @' + Rn + '+,SR';
      return '.word ' + word.toString(16);
    }
    case 5: return 'MOV.L @(' + ((word >> 4) & 15) * 4 + ',' + Rm + '),' + Rn;
    case 6: {
      const sub = low & 15;
      const m2 = (word >> 4) & 15;
      if (sub === 0) return 'MOV.B @' + Rm + ',' + Rn;
      if (sub === 1) return 'MOV.W @' + Rm + ',' + Rn;
      if (sub === 2) return 'MOV.L @' + Rm + ',' + Rn;
      if (sub === 3) return 'MOV ' + Rm + ',' + Rn;
      if (sub === 4) return 'MOV.B @' + Rm + '+,' + Rn;
      if (sub === 5) return 'MOV.W @' + Rm + '+,' + Rn;
      if (sub === 6) return 'MOV.L @' + Rm + '+,' + Rn;
      if (sub === 7) return 'NOT ' + Rm + ',' + Rn;
      if (sub === 8) return 'SWAP.B ' + Rm + ',' + Rn;
      if (sub === 9) return 'SWAP.W ' + Rm + ',' + Rn;
      if (sub === 10) return 'NEG.C ' + Rm + ',' + Rn;
      if (sub === 11) return 'NEG ' + Rm + ',' + Rn;
      if (sub === 12) return 'EXTU.B ' + Rm + ',' + Rn;
      if (sub === 13) return 'EXTU.W ' + Rm + ',' + Rn;
      if (sub === 14) return 'EXTS.B ' + Rm + ',' + Rn;
      if (sub === 15) return 'EXTS.W ' + Rm + ',' + Rn;
      return '.word ' + word.toString(16);
    }
    case 7: return 'ADD #' + (low8 >= 128 ? low8 - 256 : low8) + ',' + Rn;
    case 8: {
      const sub = (word >> 8) & 15;
      const disp = (low8 >= 128) ? low8 - 256 : low8;
      if (sub === 0) return 'MOV.B R0,@(' + disp + ',' + Rm + ')';
      if (sub === 1) return 'MOV.W R0,@(' + disp * 2 + ',' + Rm + ')';
      if (sub === 4) return 'MOV.B @(' + disp + ',' + Rm + '),R0';
      if (sub === 5) return 'MOV.W @(' + disp * 2 + ',' + Rm + '),R0';
      if (sub === 8) return 'CMP/EQ #' + (disp >= 128 ? disp - 256 : disp) + ',R0';
      if (sub === 9) return 'BT ' + target8;
      if (sub === 11) return 'BF ' + target8;
      return '.word ' + word.toString(16);
    }
    case 9: return 'MOV.W @(' + (pc + 4 + low8 * 2).toString(16) + '),' + Rn + '  ; PC-rel';
    case 10: return 'BRA ' + target12;
    case 11: return 'BSR ' + target12;
    case 12: {
      const sub = (word >> 8) & 15;
      const disp = low8 * 4;
      if (sub === 0) return 'MOV.B R0,@(' + (pc + 4 + disp).toString(16) + ',GBR)  ; PC-rel';
      if (sub === 1) return 'MOV.W R0,@(' + (pc + 4 + disp * 2).toString(16) + ',GBR)';
      if (sub === 2) return 'MOV.L R0,@(' + (pc + 4 + disp * 4).toString(16) + ',GBR)';
      if (sub === 3) return 'TRAPA #' + low8;
      if (sub === 4) return 'MOV.B @(' + (pc + 4 + disp).toString(16) + ',GBR),R0';
      if (sub === 5) return 'MOV.W @(' + (pc + 4 + disp * 2).toString(16) + ',GBR),R0';
      if (sub === 6) return 'MOV.L @(' + (pc + 4 + disp * 4).toString(16) + ',GBR),R0';
      if (sub === 7) return 'MOVA ' + (pc + 4 + disp * 4).toString(16) + '  ; MOVA-Table';
      if (sub === 8) return 'TST #' + low8 + ',R0';
      if (sub === 9) return 'AND #' + low8 + ',R0';
      if (sub === 10) return 'XOR #' + low8 + ',R0';
      if (sub === 11) return 'OR #' + low8 + ',R0';
      if (sub === 12) return 'TST.B #' + low8 + ',@(R0,GBR)';
      if (sub === 13) return 'AND.B #' + low8 + ',@(R0,GBR)';
      if (sub === 14) return 'XOR.B #' + low8 + ',@(R0,GBR)';
      if (sub === 15) return 'OR.B #' + low8 + ',@(R0,GBR)';
      return '.word ' + word.toString(16);
    }
    case 13: return 'MOV.L @(' + (pc + 4 + low8 * 4).toString(16) + '),' + Rn + '  ; PC-rel ← TABELLE!';
    case 14: {
      const sub = low & 15;
      if (sub === 0) return 'MOV.B @' + Rm + '+,R0';
      if (sub === 1) return 'MOV.W @' + Rm + '+,R0';
      if (sub === 2) return 'MOV.L @' + Rm + '+,' + Rn;
      if (sub === 3) return 'MOV ' + Rm + ',' + Rn;
      if (sub === 4) return 'MOV.B @' + Rm + ',R0';
      if (sub === 5) return 'MOV.W @' + Rm + ',R0';
      if (sub === 6) return 'MOV.L @' + Rm + ',' + Rn;
      if (sub === 7) return 'ADD ' + Rm + ',' + Rn;
      if (sub === 8) return 'CMP/EQ ' + Rm + ',' + Rn;
      if (sub === 12) return 'EXTU.B ' + Rm + ',R0';
      if (sub === 13) return 'EXTU.W ' + Rm + ',R0';
      if (sub === 14) return 'EXTS.B ' + Rm + ',R0';
      if (sub === 15) return 'EXTS.W ' + Rm + ',R0';
      return '.word ' + word.toString(16);
    }
    case 15: return 'F' + (word & 0x0fff).toString(16);
  }
  return '.word ' + word.toString(16);
}

module.exports = { disasm16 };
if (require.main === module) {
  const fs = require('fs');
  const path = require('path');
  const { makeFsm } = require('./iso_fs');
  const ROOT = path.resolve(__dirname, '..');
  const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
  const b = eu.readFile('0BOOT.BIN');
  const argv = process.argv.slice(2);
  const off = parseInt(argv[0] || '28000', 10);
  const len = parseInt(argv[1] || '512', 10);
  for (let o = off; o < off + len; o += 2) {
    const word = (b[o] << 8) | b[o + 1];
    const txt = disasm16(word, o, 0);
    console.log(o.toString(16).padStart(6) + ': ' + word.toString(16).padStart(4, '0') + '  ' + txt);
  }
}
