// r160a.js — Segment-Struktur des PROGRAM.507 (EU/JP/FR) + Entropie + Kreuz-XOR
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');

function read507(trackPath) {
  const fsm = makeFsm(fs.readFileSync(trackPath));
  return fsm.readFile('D_SAVIOR/PROGRAM.507');
}
function ent(b, s, n) {
  const h = new Float64Array(256);
  const e = Math.min(b.length, s + n);
  for (let i = s; i < e; i++) h[b[i]]++;
  const tot = e - s; let H = 0;
  for (let i = 0; i < 256; i++) if (h[i]) H -= (h[i] / tot) * Math.log2(h[i] / tot);
  return H;
}
const EU = read507(path.join('Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const JP = read507(path.join('Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin'));
const FR = read507(path.join('_work', 'fr_track1.bin'));

console.log('EU507=' + EU.length + ' JP507=' + JP.length + ' FR507=' + FR.length);
console.log('--- Header EU (0x00-0x60) ---');
for (let o = 0; o < 0x60; o += 16) {
  let h = '';
  for (let k = o; k < o + 16; k++) h += EU[k].toString(16).padStart(2, '0') + ' ';
  console.log('0x' + o.toString(16).padStart(3, '0') + ': ' + h);
}
console.log('--- Header JP ---');
for (let o = 0; o < 0x60; o += 16) {
  let h = '';
  for (let k = o; k < o + 16; k++) h += JP[k].toString(16).padStart(2, '0') + ' ';
  console.log('0x' + o.toString(16).padStart(3, '0') + ': ' + h);
}
console.log('--- Header FR ---');
for (let o = 0; o < 0x60; o += 16) {
  let h = '';
  for (let k = o; k < o + 16; k++) h += FR[k].toString(16).padStart(2, '0') + ' ';
  console.log('0x' + o.toString(16).padStart(3, '0') + ': ' + h);
}

// Pointer-Kandidaten: u32 BE im Bereich 0x002B9000..0x002B9000+len
function ptrs(b) {
  const out = [];
  for (let o = 0; o < 0x400; o += 4) {
    if (o + 4 > b.length) break;
    const v = b.readUInt32BE(o);
    if (v >= 0x002B9000 && v < 0x002B9000 + b.length) out.push({ at: o, off: v - 0x002B9000 });
  }
  return out;
}
const pe = ptrs(EU), pj = ptrs(JP), pf = ptrs(FR);
console.log('--- Zeiger EU: ' + pe.length + ', JP: ' + pj.length + ', FR: ' + pf.length + ' ---');
console.log(pe.map(p => '0x' + p.at.toString(16) + '->0x' + p.off.toString(16)).join(' '));
console.log(pe.map(p => '0x' + p.off.toString(16)).join(' '));

// gleiche Zeiger in JP/FR?
function sameSet(a, b) {
  const A = a.map(p => p.off), B = b.map(p => p.off);
  return A.length === B.length && A.every((x, i) => x === B[i]);
}
console.log('JP-Zeiger identisch: ' + sameSet(pe, pj) + ' , FR identisch: ' + sameSet(pe, pf));

// Kreuz-XOR der drei Dateien: Gleichheit / Entropie
function diffEnt(a, b, s, n) {
  const e = Math.min(a.length, b.length, s + n);
  const h = new Float64Array(256);
  for (let i = s; i < e; i++) h[a[i] ^ b[i]]++;
  const tot = e - s; let H = 0;
  for (let i = 0; i < 256; i++) if (h[i]) H -= (h[i] / tot) * Math.log2(h[i] / tot);
  return H;
}
function sameCount(a, b, s, n) {
  const e = Math.min(a.length, b.length, s + n); let c = 0;
  for (let i = s; i < e; i++) if (a[i] === b[i]) c++;
  return c + '/' + (e - s);
}
console.log('--- Kreuzvergleich ---');
console.log('EU==FR identische Bytes 0x0-0x2000: ' + sameCount(EU, FR, 0, 0x2000));
console.log('EU==JP identische Bytes 0x0-0x2000: ' + sameCount(EU, JP, 0, 0x2000));
console.log('Entropie EU[0x1FC4..+0x400] = ' + ent(EU, 0x1FC4, 0x400).toFixed(3));
console.log('Entropie JP[0x1FC4..+0x400] = ' + ent(JP, 0x1FC4, 0x400).toFixed(3));
console.log('Entropie FR[0x1FC4..+0x400] = ' + ent(FR, 0x1FC4, 0x400).toFixed(3));
console.log('XOR-Entropie EU^FR = ' + diffEnt(EU, FR, 0x1FC4, 0x2000).toFixed(3));
console.log('XOR-Entropie EU^JP = ' + diffEnt(EU, JP, 0x1FC4, 0x2000).toFixed(3));
console.log('XOR-Entropie FR^JP = ' + diffEnt(FR, JP, 0x1FC4, 0x2000).toFixed(3));

// Wo sind EU und FR IDENTISCH? (Byte-Gleichheit pro 256er-Block)
console.log('--- EU/FR Gleichheit pro 0x100-Block (0x0-0x6000) ---');
let line = '';
for (let o = 0; o < 0x6000; o += 0x100) {
  let c = 0; for (let i = 0; i < 0x100; i++) if (EU[o + i] === FR[o + i]) c++;
  line += '0x' + o.toString(16) + ':' + c + ' ';
  if ((o / 0x100) % 4 === 3) { console.log(line); line = ''; }
}
