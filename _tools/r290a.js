// r290a.js — PROGRAM.496: Textblock strukturell analysieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = EU.readFile('D_SAVIOR/PROGRAM.496');
const LO = 0x2a000, HI = 0x308a9;

// Codefolge einlesen
const codes = [];
for (let p = LO; p + 1 < HI; p += 2) codes.push(d.readUInt16BE(p));

// Histogramm
const hist = new Map();
for (const c of codes) hist.set(c, (hist.get(c) || 0) + 1);
const top = [...hist].sort((a, b) => b[1] - a[1]).slice(0, 20);
console.log('Haeufigste Codes: ' + top.map(([c, n]) => '0x' + c.toString(16) + ':' + n).join('  '));
console.log('Verschiedene Codes: ' + hist.size);

// Wo kommen 0x000/0x108 gehaeuft vor? -> Textbereich eingrenzen
function countIn(start, end, v) { let n = 0; for (let i = start; i < end; i++) if (codes[i] === v) n++; return n; }
const step = 256; // 256 Codes = 512 Byte
console.log('\nCode-Dichte je 512-Byte-Fenster (0x000, 0x108, distinct):');
for (let i = 0; i + step <= codes.length; i += step) {
  const set = new Set(codes.slice(i, i + step));
  console.log('  Datei 0x' + (LO + i * 2).toString(16) + '  nul=' + String(countIn(i, i + step, 0)).padStart(3) +
    '  sp=' + String(countIn(i, i + step, 0x108)).padStart(3) + '  distinct=' + String(set.size).padStart(3));
}
