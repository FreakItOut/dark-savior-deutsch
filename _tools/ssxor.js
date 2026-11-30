// ssxor.js — EU XOR FR im Dialogblock: der Schlüssel-Test
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507'), F = fr.readFile('D_SAVIOR/PROGRAM.507');
const ST = 0x1FC4, EN = 0xC6D8;
let zeros = 0, tot = 0;
const h = {};
const xor = [];
for (let k = ST; k < EN; k++) {
  const x = E[k] ^ F[k];
  xor.push(x);
  if (x === 0) zeros++;
  h[x] = (h[x] || 0) + 1;
  tot++;
}
console.log('Die XOR-Bytes: ' + tot + ', davon NULL: ' + zeros + ' (' + (zeros / tot * 100).toFixed(1) + '%)');
const top = Object.entries(h).sort((a, b) => b[1] - a[1]).slice(0, 16);
console.log('Die Top-16 XOR-Werte: ' + top.map(([k, v]) => k.toString(16) + ':' + v).join(' '));
// Die Entropie des XOR
let ent = 0;
for (const v of Object.values(h)) { const p = v / tot; ent -= p * Math.log2(p); }
console.log('Die XOR-Entropie: ' + ent.toFixed(2) + ' bits');
// Test: sind die Nullen geklustert (die Leerzeichen-Stellen)?
let maxRun = 0, run = 0;
for (const x of xor) { if (x === 0) { run++; if (run > maxRun) maxRun = run; } else run = 0; }
console.log('Der laengste Null-Run: ' + maxRun);
// Die ersten 64 XOR-Bytes + die Position der Nullen
console.log('Die ersten 64: ' + xor.slice(0, 64).map(x => x.toString(16).padStart(2, '0')).join(' '));
