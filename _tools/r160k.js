// r160k.js — Sauberer Membership-Test (8-bit und 16-bit)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const f507 = EU.readFile('D_SAVIOR/PROGRAM.507');

const pairs = [];
for (let i = 0; i < 228; i++) pairs.push([f507.readUInt16BE(0x40 + i * 4), f507.readUInt16BE(0x42 + i * 4)]);
const A8 = new Set(pairs.filter(p => p[0] <= 0xff).map(p => p[0]));
const B8 = new Set(pairs.filter(p => p[1] <= 0xff).map(p => p[1]));
const A16 = new Set(pairs.map(p => p[0]));
const B16 = new Set(pairs.map(p => p[1]));
console.log('|A8|=' + A8.size + ' |B8|=' + B8.size + ' |A16|=' + A16.size + '  Zufallsbasis A8=' + (100 * A8.size / 256).toFixed(0) + '%');
console.log('A8: ' + [...A8].sort((x, y) => x - y).map(x => x.toString(16)).join(' '));

function frac8(b, s, n, S) { const e = Math.min(b.length, s + n); let h = 0; for (let i = s; i < e; i++) if (S.has(b[i])) h++; return 100 * h / (e - s); }
function frac16(b, s, n, S, odd) {
  const e = Math.min(b.length, s + n); let h = 0, t = 0;
  for (let i = s + odd; i + 1 < e; i += 2) { t++; if (S.has((b[i] << 8) | b[i + 1])) h++; }
  return { p: 100 * h / t, n: t };
}
const cases = [['507', 0x1FC4], ['508', 0x211A], ['509', 0x1308], ['517', 0x1452]];
for (const [nm, s] of cases) {
  const b = EU.readFile('D_SAVIOR/PROGRAM.' + nm);
  const r16a = frac16(b, s, 0x2000, A16, 0), r16b = frac16(b, s, 0x2000, A16, 1);
  console.log(nm + ' @0x' + s.toString(16) + ': 8bit A8=' + frac8(b, s, 0x2000, A8).toFixed(1) + '% B8=' + frac8(b, s, 0x2000, B8).toFixed(1) +
    '% | 16bit A16=' + r16a.p.toFixed(1) + '%/' + r16b.p.toFixed(1) + '%  (Zufall A16=' + (100 * A16.size / 65536).toFixed(2) + '%)');
}
// Kontrolle: Grafikbereich
const g = EU.readFile('D_SAVIOR/PROGRAM.507');
console.log('Kontrolle 0xD000(+2K): 8bit A8=' + frac8(g, 0xD000, 0x800, A8).toFixed(1) + '%');

// Wo im 507 liegen 8-bit-A8-Dichten hoch? Karte
console.log('=== A8-Dichte pro 0x400 im 507 ===');
let line = '';
for (let o = 0; o + 0x400 <= g.length; o += 0x400) {
  const d = frac8(g, o, 0x400, A8);
  line += (d >= 95 ? '#' : d >= 85 ? '+' : d >= 73 ? '.' : ' ') ;
  if ((o / 0x400) % 64 === 63) { console.log('  0x' + (o - 63 * 0x400).toString(16) + ': ' + line); line = ''; }
}
if (line) console.log('  ...: ' + line);
