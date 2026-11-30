// r175b.js — Feinjustierung: Symbolzeiger-Offset x Startmaske, ueber 10 Eintraege
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const P507 = EU.readFile('D_SAVIOR/PROGRAM.507');
const MEM = [];
MEM.push({ base: 0x292000, buf: P4 });
MEM.push({ base: 0x2B9000, buf: P507 });
const ST = new Map();
function mem8(a) {
  for (const m of MEM) { if (a >= m.base && a < m.base + m.buf.length) return m.buf[a - m.base]; }
  if (a >= 0x2D0000 && a < 0x2D4000) return 0;
  return 0;
}
const mem16 = a => (mem8(a) << 8) | mem8(a + 1);
const TREE_BASE = 0x2B75DC, ENTRY_BASE = 0x2BAFC4;
const bank = 0x1FC4;
const entries = [];
{
  let o = bank + P507.readUInt16BE(bank);
  for (let i = 0; i < 1030; i++) { const L = P507[o]; entries.push({ i, off: o, len: L }); o += 1 + L; }
}
function dec(dataOff, symPtrDelta, symMaskStart, maxSym) {
  let dataPtr = dataOff, dataMask = 0x80, ctx = 0x83;
  const out = [];
  for (let n = 0; n < maxSym; n++) {
    const tOff = mem16(TREE_BASE + ctx * 2);
    if (tOff === 0) return { out, err: 'ctx' };
    const treeStart = (TREE_BASE + tOff) >>> 0;
    let uVar4 = 0x80, iVar6 = 0, pcVar7 = treeStart, uVar5 = 0x80, pcVar8 = treeStart;
    let sym = -1;
    outer:
    for (let g = 0; g < 200; g++) {
      let cVar1 = mem8(pcVar8);
      for (;;) {
        const uVar2 = cVar1 & uVar5;
        uVar5 = uVar5 >> 1;
        if (uVar5 === 0) { pcVar8++; uVar5 = 0x80; }
        if (uVar2 !== 0) {
          pcVar7 = (treeStart + iVar6 + symPtrDelta) >>> 0;
          uVar4 = symMaskStart; uVar5 = 0; iVar6 = 0;
          do {
            uVar5 = (uVar5 * 2) >>> 0;
            const bt = mem8(pcVar7) & uVar4;
            uVar4 = uVar4 >> 1;
            if (uVar4 === 0) { pcVar7++; uVar4 = 0x80; }
            iVar6++;
            if (bt !== 0) uVar5 = (uVar5 | 1) >>> 0;
          } while (iVar6 < 8);
          sym = uVar5; break outer;
        }
        const db = mem8(dataPtr), dm = dataMask;
        let iVar3 = dm >> 1;
        dataMask = iVar3;
        if (iVar3 === 0) { dataMask = uVar4; dataPtr++; }
        iVar3 = 1;
        if ((db & dm) === 0) { cVar1 = mem8(pcVar8); continue outer; }
        do {
          const u2 = mem8(pcVar8) & uVar5;
          uVar5 = uVar5 >> 1;
          if (uVar5 === 0) { pcVar8++; uVar5 = 0x80; }
          if (u2 === 0) iVar3++; else { iVar3--; iVar6--; }
        } while (iVar3 > 0);
        cVar1 = mem8(pcVar8);
      }
    }
    if (sym < 0) return { out, err: 'sym' };
    ctx = sym;
    if (sym === 0x83) return { out, ok: true };
    out.push(sym);
  }
  return { out, err: 'lang' };
}
const isP = c => c >= 32 && c <= 126;
const isLet = c => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 32;
let best = null;
for (const delta of [-1, 0, 1, 2]) {
  for (const mask of [0x80, 0x40]) {
    let okc = 0, chars = 0, lets = 0; let sample = '';
    for (const ent of entries.slice(0, 10)) {
      const r = dec(ent.off + 1, delta, mask, 300);
      if (r.ok) okc++;
      for (const c of r.out) { chars++; if (isLet(c)) lets++; }
      if (!sample) sample = r.out.map(c => isP(c) ? String.fromCharCode(c) : '.').join('');
    }
    const score = chars ? lets / chars : 0;
    console.log('delta=' + String(delta).padStart(2) + ' mask=0x' + mask.toString(16) + ': Terminatoren ' + okc + '/10, Zeichen ' + chars + ', Buchstabenanteil ' + (100 * score).toFixed(0) + '%  "' + sample.slice(0, 60) + '"');
    if (!best || (okc > best.okc) || (okc === best.okc && score > best.score)) best = { delta, mask, okc, score, sample };
  }
}
console.log('');
console.log('BESTE: delta=' + best.delta + ' mask=0x' + best.mask.toString(16) + ' (' + best.okc + '/10 Terminatoren, ' + (100 * best.score).toFixed(0) + '% Buchstaben)');
console.log('  "' + best.sample + '"');
