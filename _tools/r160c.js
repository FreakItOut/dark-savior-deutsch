// r160c.js — Periodizitaets-Test: Repeating-Key-XOR / additive Chiffre?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
function read507(t) { return makeFsm(fs.readFileSync(t)).readFile('D_SAVIOR/PROGRAM.507'); }
const EU = read507('Original_CD/Dark Savior (Europe) (Track 1).bin');
const JP = read507('Original_CD_JP/Dark Savior (Japan) (Track 1).bin');

const S = 0x1FC4, E = Math.min(EU.length, 0x1358A); // FR-Diff-Bereich

function entOf(arr, n) {
  const h = new Int32Array(256);
  for (let i = 0; i < n; i++) h[arr[i]]++;
  let H = 0;
  for (let i = 0; i < 256; i++) if (h[i]) { const p = h[i] / n; H -= p * Math.log2(p); }
  return H;
}
function scan(b, S, E, label) {
  const n = E - S;
  const xorBuf = new Uint8Array(n), addBuf = new Uint8Array(n);
  const res = [];
  for (let K = 1; K <= 1024; K++) {
    const m = n - K;
    for (let i = 0; i < m; i++) {
      xorBuf[i] = b[S + i] ^ b[S + i + K];
      addBuf[i] = (b[S + i + K] - b[S + i]) & 255;
    }
    res.push({ K, hx: entOf(xorBuf, m), ha: entOf(addBuf, m) });
  }
  res.sort((a, b) => a.hx - b.hx);
  console.log('=== ' + label + ': beste XOR-Perioden (kleinste Entropie) ===');
  for (let i = 0; i < 12; i++) console.log('  K=' + res[i].K + '  Hxor=' + res[i].hx.toFixed(3) + '  Hadd=' + res[i].ha.toFixed(3));
  res.sort((a, b) => a.ha - b.ha);
  console.log('=== ' + label + ': beste ADD-Perioden ===');
  for (let i = 0; i < 12; i++) console.log('  K=' + res[i].K + '  Hadd=' + res[i].ha.toFixed(3) + '  Hxor=' + res[i].hx.toFixed(3));
  // Median als Referenz
  const med = res.map(r => r.ha).sort((a, b) => a - b)[Math.floor(res.length / 2)];
  console.log('  Median Hadd=' + med.toFixed(3));
}
scan(EU, S, E, 'EU 0x1FC4-0x1358A (' + (E - S) + ' B)');
scan(JP, 0x1F7C, Math.min(JP.length, 0x1F7C + (E - S)), 'JP 0x1F7C +' + (E - S) + ' B');

// Wiederholte 8-Byte-Muster im EU-Segment (Perioden-Hinweis)
console.log('=== Exakte 8-Byte-Wiederholungen im EU-Segment (Abstand <= 0x4000) ===');
const seen = new Map();
let hits = 0;
for (let o = S; o + 8 <= E && hits < 40; o++) {
  const key = EU.readUInt32BE(o).toString(16) + ':' + EU.readUInt32BE(o + 4).toString(16);
  if (seen.has(key)) {
    const prev = seen.get(key);
    if (o - prev <= 0x4000) { console.log('  0x' + prev.toString(16) + ' == 0x' + o.toString(16) + '  Abstand 0x' + (o - prev).toString(16)); hits++; }
  } else seen.set(key, o);
}
