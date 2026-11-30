// r160j.js — Ist der Text mit den Codes der 0x40-Tabelle geschrieben?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

function table(b) {
  const A = new Set(), B = new Set(), pairs = [];
  for (let i = 0; i < 228; i++) {
    const o = 0x40 + i * 4;
    if (o + 4 > b.length) break;
    const a = b.readUInt16BE(o), c = b.readUInt16BE(o + 2);
    pairs.push([a, c]); A.add(a & 0xff); B.add(c & 0xff);
  }
  return { A, B, pairs };
}
function frac(b, s, n, S) {
  const e = Math.min(b.length, s + n);
  let hit = 0; for (let i = s; i < e; i++) if (S.has(b[i])) hit++;
  return hit / (e - s);
}

const f507 = EU.readFile('D_SAVIOR/PROGRAM.507');
const t = table(f507);
console.log('Codes Spalte1 (<=0xFF): ' + [...t.A].sort((x, y) => x - y).map(x => x.toString(16)).join(' '));
console.log('Codes Spalte2 (<=0xFF): n=' + t.B.size);

const cases = [
  ['507', 'D_SAVIOR/PROGRAM.507', 0x1FC4],
  ['508', 'D_SAVIOR/PROGRAM.508', 0x211A],
  ['509', 'D_SAVIOR/PROGRAM.509', 0x1308],
  ['517', 'D_SAVIOR/PROGRAM.517', 0x1452],
  ['514', 'D_SAVIOR/PROGRAM.514', 0x0C],
  ['515', 'D_SAVIOR/PROGRAM.515', 0x0C],
];
for (const [nm, f, s] of cases) {
  const b = EU.readFile(f);
  const n = Math.min(0x4000, b.length - s);
  console.log(nm + ' ab 0x' + s.toString(16) + ' (+' + n + 'B): Anteil Spalte1=' + (100 * frac(b, s, n, t.A)).toFixed(1) +
    '%  Spalte2=' + (100 * frac(b, s, n, t.B)).toFixed(1) + '%  (Zufall ~' + (100 * t.A.size / 256).toFixed(0) + '%)');
}

// Kontrolle: in einem Code-/Grafikbereich
console.log('Kontrolle 507 0x40000(+4K): ' + (100 * frac(f507, 0x40000, 0x1000, t.A)).toFixed(1) + '%');

// Wenn es passt: Text mit der Tabelle "rendern" (Byte -> Spalte1-Index)
console.log('=== 507 Textbereich 0x1FC4, 0x400 B, Byte->Index in Spalte1 ===');
const s1 = [...t.A].sort((x, y) => x - y);
const map = new Map(); s1.forEach((c, i) => map.set(c, i));
let out = '';
for (let i = 0; i < 0x400; i++) {
  const c = f507[0x1FC4 + i];
  out += map.has(c) ? String.fromCharCode(65 + (map.get(c) % 26)) : '.';
  if (i % 64 === 63) { console.log('  ' + out); out = ''; }
}
