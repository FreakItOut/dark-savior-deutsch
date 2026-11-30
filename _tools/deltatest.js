// deltatest.js — Die Delta-XOR/Delta-ADD-Decodierung + die Entropie-Messung
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');

const ST = 8134;
const Z = E.slice(ST, ST + 4096);
function entropy(out) {
  if (!out.length) return 8;
  const h = new Array(256).fill(0);
  for (const v of out) h[v]++;
  let e = 0;
  for (const c of h) if (c) { const p = c / out.length; e -= p * Math.log2(p); }
  return e;
}
console.log('Die Eingabe-Entropie: ' + entropy(Z).toFixed(2));

// 1) Delta-XOR: out[i] = in[i] ^ in[i-1]
const dx = [Z[0]];
for (let i = 1; i < Z.length; i++) dx.push(Z[i] ^ Z[i - 1]);
console.log('Delta-XOR: H=' + entropy(dx).toFixed(2) + '  erste 32: ' + dx.slice(0, 32).map(v => v.toString(16).padStart(2, '0')).join(' '));

// 2) Delta-ADD: out[i] = in[i] - in[i-1]
const da = [Z[0]];
for (let i = 1; i < Z.length; i++) da.push((Z[i] - Z[i - 1]) & 0xff);
console.log('Delta-ADD: H=' + entropy(da).toFixed(2));

// 3) XOR mit den Konstanten (alle 256 Keys)
let best = [];
for (let k = 0; k < 256; k++) {
  const o = Z.map(v => v ^ k);
  const e = entropy(o);
  best.push({ k, e });
}
best.sort((a, b2) => a.e - b2.e);
console.log('Die besten XOR-Konstanten: ' + best.slice(0, 5).map(x => '0x' + x.k.toString(16) + ':H=' + x.e.toFixed(2)).join(' '));

// 4) ADD mit den Konstanten
best = [];
for (let k = 0; k < 256; k++) {
  const o = Z.map(v => (v + k) & 0xff);
  const e = entropy(o);
  best.push({ k, e });
}
best.sort((a, b2) => a.e - b2.e);
console.log('Die besten ADD-Konstanten: ' + best.slice(0, 5).map(x => '0x' + x.k.toString(16) + ':H=' + x.e.toFixed(2)).join(' '));

// 5) Der Nibble-Swap-Test
const ns = Z.map(v => ((v >> 4) | ((v & 15) << 4)));
console.log('Nibble-Swap: H=' + entropy(ns).toFixed(2));

// 6) Bit-Reversal pro Byte
const br = Z.map(v => {
  let r = 0;
  for (let k = 0; k < 8; k++) r |= ((v >> k) & 1) << (7 - k);
  return r;
});
console.log('Bit-Reverse: H=' + entropy(br).toFixed(2));
