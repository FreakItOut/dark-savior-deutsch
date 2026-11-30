// r161h.js — PROGRAM.514/515: Tabellenende finden und Nutzdaten analysieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
function vis(b, s, n) {
  for (let o = s; o < s + n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < Math.min(o + 16, s + n); k++) { h += b[k].toString(16).padStart(2, '0') + ' '; const c = b[k]; a += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.'; }
    console.log('0x' + o.toString(16).padStart(5, '0') + ': ' + h.padEnd(48) + ' ' + a);
  }
}
for (const nm of ['514', '515']) {
  const b = EU.readFile('D_SAVIOR/PROGRAM.' + nm);
  console.log('=========== PROGRAM.' + nm + ' (' + b.length + ' B) ===========');
  vis(b, 0, 0x100);
  // Tabelle parsen: ab 0x0C? (id,len)-Paare bis Muster bricht
  let o = 0x0C, entries = 0, sum = 0;
  while (o + 4 <= b.length) {
    const id = b.readUInt16BE(o), len = b.readUInt16BE(o + 2);
    if (id === 0xFFFF) { o += 4; continue; }
    if (id > 0x200 || len === 0 || len > 0x2000) break;
    entries++; sum += len; o += 4;
    if (entries > 3000) break;
  }
  console.log('  Tabellen-Eintraege: ' + entries + ', Summe Laengen=' + sum + ' (0x' + sum.toString(16) + '), Tabellenende 0x' + o.toString(16));
  console.log('  Datei-Rest ab Tabellenende: ' + (b.length - o) + ' B');
  // Nutzdaten ab Tabellenende
  const P = o;
  const hist = new Int32Array(256);
  for (let i = P; i < b.length; i++) hist[b[i]]++;
  const tot = b.length - P;
  let H = 0, distinct = 0;
  for (let i = 0; i < 256; i++) if (hist[i]) { distinct++; const p = hist[i] / tot; H -= p * Math.log2(p); }
  console.log('  Nutzdaten: ' + tot + ' B, ' + distinct + ' verschiedene Bytewerte, H=' + H.toFixed(3));
  const top = [...hist].map((v, i) => [i, v]).sort((a, c) => c[1] - a[1]).slice(0, 16);
  console.log('  Haeufigste: ' + top.map(x => x[0].toString(16).padStart(2, '0') + ':' + (100 * x[1] / tot).toFixed(1) + '%').join(' '));
  vis(b, P, 0x80);
}
