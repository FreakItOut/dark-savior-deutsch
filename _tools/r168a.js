// r168a.js — Echte XREF-Analyse: MOV.L @(disp,PC) pro Instruktion aufloesen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const BASE = 0x292000, SZ = p4.length;

// Alle MOV.L @(disp,PC),Rn (Opcode 0xD0..0xD5) linear einsammeln
const refs = []; // { pc, target, value }
for (let o = 0; o + 4 <= SZ; o += 2) {
  const w = (p4[o] << 8) | p4[o + 1];
  if ((w & 0xF000) === 0xD000) {
    const disp = w & 0xFF;
    const pcBase = (BASE + o + 4) & ~3;
    const tAddr = pcBase + disp * 4;
    const tOff = tAddr - BASE;
    if (tOff >= 0 && tOff + 4 <= SZ) {
      const value = p4.readUInt32BE(tOff);
      refs.push({ pc: o, reg: (w >> 8) & 0xF, poolOff: tOff, value });
    }
  }
}
console.log('MOV.L-Pool-Referenzen: ' + refs.length);
// Zielwerte gruppieren
const byVal = new Map();
for (const r of refs) {
  if (!byVal.has(r.value)) byVal.set(r.value, []);
  byVal.get(r.value).push(r.pc);
}
// nur Werte, die in die Datei selbst zeigen (Daten) oder in Bankbereich
const inFile = [...byVal].filter(([v]) => v >= BASE && v < BASE + SZ);
const inBank = [...byVal].filter(([v]) => v >= 0x2B9000 && v < 0x2D0000);
console.log('  verschiedene Zielwerte: ' + byVal.size + ', davon in die Datei: ' + inFile.length + ', in Bankbereich: ' + inBank.length);

console.log('');
console.log('=== Alle Datei-internen Ziele, sortiert nach Adresse (mit Anzahl Code-Stellen) ===');
const sorted = inFile.map(([v, pcs]) => ({ off: v - BASE, n: pcs.length, pcs })).sort((a, b) => a.off - b.off);
for (const s of sorted) console.log('  0x' + s.off.toString(16).padStart(5, '0') + '  von ' + s.n + ' Stelle(n)  ' + s.pcs.slice(0, 6).map(x => '0x' + x.toString(16)).join(' '));
