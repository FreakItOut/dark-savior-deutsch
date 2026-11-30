// r167a.js — Literal-Pools in program.004, die auf Daten INNERHALB der Datei zeigen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const BASE = 0x292000, SZ = p4.length;

// (a) alle 4-Byte-aligned u32, die in [BASE, BASE+SZ) liegen = Zeiger in die Datei selbst
const ptrs = [];
for (let o = 0; o + 4 <= SZ; o += 2) {
  const v = p4.readUInt32BE(o);
  if (v >= BASE + 0x100 && v < BASE + SZ) ptrs.push({ at: o, target: v - BASE });
}
console.log('Zeiger in die eigene Datei: ' + ptrs.length);
// Ziel-Histogramm in 1-K-Bloecken
const bucket = new Map();
for (const p of ptrs) { const k = p.target >> 10; bucket.set(k, (bucket.get(k) || 0) + 1); }
const top = [...bucket].sort((a, b) => b[1] - a[1]).slice(0, 20);
console.log('Zielbereiche (1K-Bloecke) mit den meisten Zeigern:');
for (const [k, c] of top) console.log('  0x' + (k << 10).toString(16) + '-0x' + ((k << 10) + 0x3FF).toString(16) + ': ' + c + ' Zeiger');

// (b) zusammenhaengende Zeigertabellen: >=100 Zeiger in 4-Byte-Schritten, Ziele im selben 8-K-Fenster
console.log('');
console.log('=== Kandidaten: >=64 aufeinanderfolgende Zeiger (4 B Schritt) in ein 16-K-Fenster ===');
const hits = [];
for (let o = 0; o + 4 * 64 <= SZ; o += 2) {
  let n = 0, lo = 1e9, hi = -1, ok = true;
  while (o + 4 * (n + 1) <= SZ) {
    const v = p4.readUInt32BE(o + 4 * n);
    if (v < BASE || v >= BASE + SZ) { ok = false; break; }
    const t = v - BASE;
    if (t < lo) lo = t;
    if (t > hi) hi = t;
    if (hi - lo > 0x4000) { ok = false; break; }
    n++;
    if (n > 400) break;
  }
  if (ok && n >= 64) hits.push({ o, n, lo, hi });
}
console.log('Treffer: ' + hits.length);
for (const h of hits.slice(0, 10)) console.log('  @0x' + h.o.toString(16) + ': ' + h.n + ' Zeiger -> 0x' + h.lo.toString(16) + '..0x' + h.hi.toString(16));

// (c) kommt 0x0083 als 16-Bit-Wert haeufig vor?
console.log('');
console.log('=== Vorkommen von u16 = 0x0083 ===');
const occ = [];
for (let o = 0; o + 2 <= SZ; o += 2) if (p4.readUInt16BE(o) === 0x83) occ.push(o);
console.log('Anzahl (2-Byte-aligned): ' + occ.length + (occ.length ? ' @ ' + occ.slice(0, 20).map(x => '0x' + x.toString(16)).join(' ') : ''));
// Abstaende pruefen (Tabelle mit 0x83 als Terminator?)
if (occ.length > 3) {
  const d = [];
  for (let i = 1; i < occ.length; i++) d.push(occ[i] - occ[i - 1]);
  const hist = new Map();
  for (const x of d) hist.set(x, (hist.get(x) || 0) + 1);
  console.log('  haeufigste Abstaende: ' + [...hist].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => k + ':' + v).join(' '));
}
