// r163b.js — Bankstruktur pruefen + 132-Kontext-Tabelle in program.004 suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

console.log('=== 1) Bankkoepfe pruefen: u16 Groesse der Gruppentabelle ===');
for (const n of ['507', '508', '509', '517', '514', '515']) {
  const b = EU.readFile('D_SAVIOR/PROGRAM.' + n);
  const ptr = b.readUInt32BE(4) - 0x2B9000;
  if (ptr < 0 || ptr + 4 > b.length) { console.log('  ' + n + ': Zeiger 0x' + b.readUInt32BE(4).toString(16) + ' -> ausserhalb'); continue; }
  const size = b.readUInt16BE(ptr);
  const nGroups = (size - 2) / 2;
  const groups = [];
  for (let i = 0; i < Math.max(0, nGroups); i++) groups.push(b.readUInt16BE(ptr + 2 + i * 2));
  console.log('  ' + n + ': Bank@0x' + ptr.toString(16) + ', u16=0x' + size.toString(16) + ' (' + size + ' B) -> ' + nGroups + ' Gruppen');
  console.log('       Gruppen-Offsets: ' + groups.map(g => '0x' + g.toString(16)).join(' '));
  for (const g of groups) {
    const o = ptr + g;
    if (o + 8 > b.length) { console.log('         -> 0x' + o.toString(16) + ' AUSSERHALB'); continue; }
    const len = b[o];
    let h = ''; for (let k = 0; k < 12; k++) h += b[o + k].toString(16).padStart(2, '0') + ' ';
    console.log('         -> 0x' + o.toString(16) + ': erste Laenge=0x' + len.toString(16) + ' (' + len + ' B)  ' + h);
  }
}

console.log('');
console.log('=== 2) 132-Kontext-Tabelle in program.004 suchen ===');
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const SZ = p4.length;
function scan(width, label) {
  const cands = [];
  for (let o = 0; o + 132 * width <= SZ; o += 2) {
    let ok = true, s = -1, last = -1, maxv = 0;
    for (let i = 0; i < 132; i++) {
      const v = width === 2 ? p4.readUInt16BE(o + i * 2) : p4.readUInt32BE(o + i * 4);
      if (v >= SZ) { ok = false; break; }
      if (i === 0) s = v;
      if (v < last) ok = false;
      last = v; if (v > maxv) maxv = v;
    }
    if (ok && maxv - s > 512) cands.push({ o, s, maxv });
  }
  console.log('  ' + label + ': ' + cands.length + ' Kandidaten');
  for (const c of cands.slice(0, 10)) console.log('    @0x' + c.o.toString(16) + ': 132 Werte 0x' + c.s.toString(16) + '..0x' + c.maxv.toString(16) + ' (Spanne ' + (c.maxv - c.s) + ')');
  return cands;
}
const c2 = scan(2, 'u16, monoton steigend');
const c4 = scan(4, 'u32, monoton steigend');
