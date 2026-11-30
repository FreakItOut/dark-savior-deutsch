// r187b.js — Suche nach weiteren 132-Kontext-Baumtabellen in PROGRAM.004
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
console.log('PROGRAM.004 Groesse: ' + P4.length + ' (0x' + P4.length.toString(16) + ')');
console.log('Bekannte Tabelle bei Datei 0x255DC  (RAM 0x2B75DC)');
console.log('');
// Struktur um die bekannte Tabelle ansehen
function dump(a, n) {
  for (let o = a; o < a + n; o += 16) {
    const b = P4.slice(o, Math.min(o + 16, a + n));
    console.log('0x' + o.toString(16).padStart(5, '0') + '  ' + b.toString('hex').replace(/(..)/g, '$1 '));
  }
}
console.log('--- Bereich 0x255C0..0x25680 (Tabellenkopf) ---');
dump(0x255C0, 0xC0);
console.log('');
console.log('--- Bereich 0x256D0..0x25720 (Beginn Baumdaten) ---');
dump(0x256D0, 0x50);
console.log('');
// Scanner: 132 u16 Arrays mit plausiblen Offsets
const BK = 0x255DC;
const known = [];
for (let i = 0; i < 132; i++) known.push(P4.readUInt16BE(BK + i * 2));
console.log('Bekannte Offsets: min=0x' + Math.min(...known.filter(x => x)).toString(16) + ' max=0x' + Math.max(...known).toString(16) + '  leer=' + known.filter(x => !x).length);
console.log('');
const cands = [];
for (let base = 0; base < P4.length - 264; base += 2) {
  let nz = 0, ok = true, mx = 0;
  for (let i = 0; i < 132; i++) {
    const v = P4.readUInt16BE(base + i * 2);
    if (!v) continue;
    nz++;
    if (v > 0x3000) { ok = false; break; }
    if (v > mx) mx = v;
  }
  if (!ok || nz < 100) continue;
  // erste/letzte Baumposition pruefen: Offset muss auf Bitstring zeigen, dessen Preorder endet
  cands.push({ base, nz, mx });
}
console.log('Kandidaten (>=100 belegte Offsets, max<=0x3000): ' + cands.length);
// Bewertung: Baum am kleinsten Offset parsen
function parseTree(base, ts) {
  let p = ts, k = 0x80, bits = 0, guard = 0, leaves = 0;
  function bit() { const b = P4[p]; const v = (b & k) ? 1 : 0; k >>= 1; if (k === 0) { k = 0x80; p++; } bits++; return v; }
  function rec() {
    if (guard++ > 2000) throw 0;
    if (bit() === 1) { leaves++; return; }
    rec(); rec();
  }
  try { rec(); } catch (e) { return null; }
  return { bits, leaves, end: p };
}
const good = [];
for (const c of cands) {
  const offs = [];
  for (let i = 0; i < 132; i++) { const v = P4.readUInt16BE(c.base + i * 2); if (v) offs.push(v); }
  offs.sort((a, b) => a - b);
  const t = parseTree(c.base, c.base + offs[0]);
  if (!t || t.leaves < 8 || t.leaves > 200) continue;
  const t2 = parseTree(c.base, c.base + offs[offs.length - 1]);
  if (!t2 || t2.leaves < 8 || t2.leaves > 200) continue;
  good.push({ ...c, first: offs[0], last: offs[offs.length - 1], leaves: t.leaves, leaves2: t2.leaves });
}
console.log('Davon mit gueltigen Baeumen: ' + good.length);
for (const g of good) console.log('  base=0x' + g.base.toString(16) + '  nz=' + g.nz + '  off 0x' + g.first.toString(16) + '..0x' + g.last.toString(16) + '  Blaetter ' + g.leaves + '/' + g.leaves2);
