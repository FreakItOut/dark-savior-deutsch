// r160l.js — Delta-Histogramme + Koepfe der 4 Storyline-Skripte
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

function deltaHist(b, s, n, lag) {
  const h = new Int32Array(256); const e = Math.min(b.length - lag, s + n);
  for (let i = s; i < e; i++) h[(b[i + lag] - b[i]) & 255]++;
  const tot = e - s;
  const arr = [...h].map((v, i) => [i, v / tot]).sort((a, c) => c[1] - a[1]);
  return { top: arr.slice(0, 10), flat: 1 / 256 };
}
function show(nm, b, s, n) {
  console.log('--- ' + nm + ' (0x' + s.toString(16) + ', ' + n + ' B) ---');
  for (const lag of [1, 2, 4]) {
    const r = deltaHist(b, s, n, lag);
    console.log('  lag=' + lag + ': ' + r.top.map(x => x[0].toString(16).padStart(2, '0') + '=' + (100 * x[1]).toFixed(2) + '%').join(' ') + '  (flach=0.39%)');
  }
}
const f507 = EU.readFile('D_SAVIOR/PROGRAM.507');
show('507 Skript', f507, 0x1FC4, 0x2000);
show('507 Grafik (0xD000)', f507, 0xD000, 0x2000);
show('507 Nullbereich (0x8000)', f507, 0x8000, 0x800);
show('507 0x40000', f507, 0x40000, 0x2000);
const f508 = EU.readFile('D_SAVIOR/PROGRAM.508');
const f509 = EU.readFile('D_SAVIOR/PROGRAM.509');
const f517 = EU.readFile('D_SAVIOR/PROGRAM.517');
show('508 Skript', f508, 0x211A, 0x2000);
show('509 Skript', f509, 0x1308, 0x2000);
show('517 Skript', f517, 0x1452, 0x2000);

console.log('=== Skript-Koepfe (je 0x40 B) ===');
for (const [nm, b, s] of [['507', f507, 0x1FC4], ['508', f508, 0x211A], ['509', f509, 0x1308], ['517', f517, 0x1452]]) {
  let h = ''; for (let i = 0; i < 0x40; i++) h += b[s + i].toString(16).padStart(2, '0') + ' ';
  console.log(nm + ' @0x' + s.toString(16) + ': ' + h);
  console.log('   u16: ' + Array.from({ length: 16 }, (_, i) => b.readUInt16BE(s + i * 2).toString(16)).join(' '));
}
