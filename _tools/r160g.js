// r160g.js — Der 306-Byte-Block + Redundanzkarte des 507-Segments
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const b = EU.readFile('D_SAVIOR/PROGRAM.507');
function vis(s, n) {
  let h = '', a = '';
  for (let k = s; k < s + n; k++) { h += b[k].toString(16).padStart(2, '0') + ' '; const c = b[k]; a += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.'; }
  return h.padEnd(n * 3) + ' | ' + a;
}
console.log('=== Block @0xD44F (306 B) — erste 0x60 B ===');
for (let o = 0xD44F; o < 0xD44F + 0x60; o += 16) console.log('0x' + o.toString(16) + ': ' + vis(o, 16));
console.log('=== Kontext: 0xD3C0-0xD5F0 ===');
for (let o = 0xD3C0; o < 0xD5F0; o += 16) console.log('0x' + o.toString(16) + ': ' + vis(o, 16));

// Redundanzdichte pro 0x800-Block
const S = 0x1FC4, E = 0x1358A;
const dens = new Array(Math.ceil((E - S) / 0x800)).fill(0);
const idx = new Map();
for (let i = S; i + 8 <= E; i++) {
  const k = b.readUInt32BE(i);
  if (idx.has(k)) {
    for (const p of idx.get(k)) {
      let L = 0; while (i + L < E && b[p + L] === b[i + L] && L < 512) L++;
      if (L >= 8) { const bi = Math.floor((i - S) / 0x800); if (bi < dens.length) dens[bi] += L; }
    }
  }
  if (!idx.has(k)) idx.set(k, []);
  const a = idx.get(k); a.push(i); if (a.length > 6) a.shift();
}
console.log('=== Redundanz (Bytes in Wiederholungen >=8) pro 0x800 ===');
let line = '';
for (let i = 0; i < dens.length; i++) {
  line += '0x' + (S + i * 0x800).toString(16) + ':' + String(dens[i]).padStart(4) + '  ';
  if ((i + 1) % 4 === 0) { console.log(line); line = ''; }
}
if (line) console.log(line);
