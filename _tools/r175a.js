// r175a.js — Instruktionsnahe Simulation des Decoders FUN_002A4EE0
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');   // Basis 0x292000
const P507 = EU.readFile('D_SAVIOR/PROGRAM.507'); // Basis 0x2B9000

const MEM = new Map();
function put(base, buf) { MEM.set(base, { buf, end: base + buf.length }); }
put(0x292000, P4);
put(0x2B9000, P507);          // ueberlagert program.004
// Struktur-RAM
const ST = Buffer.alloc(0x40);

function mem8(a) {
  a = a >>> 0;
  for (const [base, { buf, end }] of MEM) { if (a >= base && a < end) return buf[a - base]; }
  if (a >= 0x2D0000 && a < 0x2D4000) return ST[a - 0x2D0000];
  return 0;
}
function mem16(a) { return (mem8(a) << 8) | mem8(a + 1); }
function mem32(a) { return ((mem8(a) << 24) | (mem8(a + 1) << 16) | (mem8(a + 2) << 8) | mem8(a + 3)) >>> 0; }
function wr32(a, v) { const o = a - 0x2D0000; ST[o] = (v >>> 24) & 255; ST[o + 1] = (v >>> 16) & 255; ST[o + 2] = (v >>> 8) & 255; ST[o + 3] = v & 255; }

const TREE_BASE = 0x2B75DC;
const ENTRY_BASE = 0x2BAFC4;

// Simulator exakt nach Ghidra-C, aber als Bit-Leser
function simulate(entryIndex, startCtx, term, symMaskStart) {
  // Struktur wie vom Setter/Walker gesetzt
  wr32(0x2D00D4 + 0, TREE_BASE);
  wr32(0x2D00D4 + 4, ENTRY_BASE);
  wr32(0x2D00D4 + 8, term);
  let base = TREE_BASE;
  // --- Eintrag suchen (Walker 0x2A4E94)
  const r2 = ENTRY_BASE;
  const off = mem16(r2 + entryIndex * 2);
  let r3 = (r2 + off) >>> 0;
  for (let i = 0; i < entryIndex; i++) { const L = mem8(r3); r3 = (r3 + 1 + L) >>> 0; }
  let dataPtr = (r3 + 1) >>> 0;
  let dataMask = 0x80;
  let ctx = startCtx;
  const out = [];
  const treeCache = new Map();
  for (let n = 0; n < 600; n++) {
    let tOff = treeCache.get(ctx);
    if (tOff === undefined) { tOff = mem16(base + ctx * 2); treeCache.set(ctx, tOff); }
    if (tOff === 0) return { out, err: 'ctx 0x' + ctx.toString(16) + ' ohne Baum' };
    const treeStart = (base + tOff) >>> 0;
    // --- Decoder gem. Ghidra-C
    let uVar4 = 0x80;         // DAT_002a4fd4
    let iVar6 = 0;
    let pcVar7 = treeStart;
    let uVar5 = uVar4;
    let pcVar8 = pcVar7;
    let sym = -1, guard = 0;
    outer:
    for (;;) {
      let cVar1 = mem8(pcVar8);
      for (;;) {
        const uVar2 = cVar1 & uVar5;
        uVar5 = uVar5 >> 1;
        if (uVar5 === 0) { pcVar8 = (pcVar8 + 1) >>> 0; uVar5 = 0x80; }
        if (uVar2 !== 0) {
          pcVar7 = (pcVar7 + iVar6 - 1) >>> 0;
          uVar4 = symMaskStart;          // helper(0x80,0)
          uVar5 = 0; iVar6 = 0;
          do {
            uVar5 = (uVar5 * 2) >>> 0;
            const bt = mem8(pcVar7) & uVar4;
            uVar4 = uVar4 >> 1;
            if (uVar4 === 0) { pcVar7 = (pcVar7 + 1) >>> 0; uVar4 = 0x80; }
            iVar6++;
            if (bt !== 0) uVar5 = (uVar5 | 1) >>> 0;
          } while (iVar6 < 8);
          sym = uVar5;
          break outer;
        }
        // Datenbit lesen
        const db = mem8(dataPtr);
        const dm = dataMask;
        let iVar3 = dm >> 1;
        dataMask = iVar3;
        if (iVar3 === 0) { dataMask = uVar4; dataPtr = (dataPtr + 1) >>> 0; }
        iVar3 = 1;
        if ((db & dm) === 0) { cVar1 = mem8(pcVar8); continue outer; }
        do {
          const u2 = mem8(pcVar8) & uVar5;
          uVar5 = uVar5 >> 1;
          if (uVar5 === 0) { pcVar8 = (pcVar8 + 1) >>> 0; uVar5 = 0x80; }
          if (u2 === 0) iVar3++;
          else { iVar3--; iVar6--; }
        } while (iVar3 > 0);
        cVar1 = mem8(pcVar8);
      }
      if (++guard > 200) return { out, err: 'Endlosschleife' };
    }
    if (sym < 0) return { out, err: 'kein Symbol' };
    ctx = sym;
    if (sym === term) return { out, ok: true };
    out.push(sym);
  }
  return { out, err: 'zu lang' };
}
const isP = c => (c >= 32 && c <= 126);
console.log('entryIdx startCtx term symMask  Ergebnis');
for (const startCtx of [0x83, 0x2B])
  for (const symMask of [0x40, 0x80])
    for (const term of [0x83, 0x2B]) {
      const r = simulate(0, startCtx, term, symMask);
      const txt = r.out.map(c => isP(c) ? String.fromCharCode(c) : '.').join('');
      const good = r.out.filter(isP).length / Math.max(1, r.out.length);
      console.log('  idx0 ctx=0x' + startCtx.toString(16) + ' term=0x' + term.toString(16) + ' mask=0x' + symMask.toString(16) +
        ': ' + (r.err || 'OK') + ' | ' + r.out.length + ' | ' + (100 * good).toFixed(0) + '% | "' + txt.slice(0, 70) + '"');
    }
