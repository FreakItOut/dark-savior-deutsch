// r651a.js — LZSS-Datensaetze dekomprimieren und nach Text suchen
const fs = require('fs');
const d = fs.readFileSync('_work/PROGRAM004.bin');
const BASE = 0x292000;
function lzss(buf, off, len) {
  let src = off, remain = len;
  const ring = Buffer.alloc(4096);
  let pos = 0x0fee;
  let bits = 0;
  const out = [];
  const nb = () => (remain > 0 ? (remain--, buf[src++]) : -1);
  const put = (b) => { ring[pos & 0xfff] = b; pos = (pos + 1) & 0xfff; out.push(b); };
  for (;;) {
    bits >>= 1;
    if ((bits & 0x100) === 0) { const b = nb(); if (b < 0) break; bits = 0xff00 | b; }
    if (bits & 1) { const b = nb(); if (b < 0) break; put(b); }
    else {
      const b1 = nb(), b2 = nb();
      if (b1 < 0 || b2 < 0) break;
      let mp = ((b2 & 0xf0) << 4) | b1, ml = (b2 & 0x0f) + 2;
      for (let i = 0; i < ml; i++) {
        const b = ring[(mp + i) & 0xfff];
        put(b);
      }
    }
    if (out.length > 200000) break;
  }
  return Buffer.from(out);
}
// Tabelle 0x17A04, 82 Eintraege
function readTable(off, n) {
  const t = [];
  for (let i = 0; i < n; i++) t.push(d.readUInt32BE(off + i * 4));
  return t;
}
const tab = readTable(0x17a04, 82);
console.log('Tabelle: ' + tab.length + ' Zeiger, erster 0x' + tab[0].toString(16) + ', letzter 0x' + tab[81].toString(16));
const words = ['blue', 'rose', 'mysterious', 'bloom', 'lavian', 'garian', 'attack', 'defense', 'speed', 'bracelet', 'sword', 'potion'];
let found = 0;
for (let i = 44; i < 82; i++) {
  const ram = tab[i];
  const off = ram - BASE;
  if (off < 0 || off + 2 > d.length) continue;
  const len = d.readUInt16BE(off);
  if (len < 8 || len > 8000) continue;
  const out = lzss(d, off + 2, len);
  if (i === 44) console.log('  Beispiel Datensatz ' + i + ': ' + len + ' B komprimiert -> ' + out.length + ' B');
  const s = out.toString('latin1').toLowerCase();
  for (const w of words) {
    const p = s.indexOf(w);
    if (p >= 0) {
      console.log('  Datensatz ' + i + ' enthaelt "' + w + '" @0x' + p.toString(16) + ': ' + JSON.stringify(out.slice(Math.max(0, p - 20), p + 60).toString('latin1')));
      found++;
      break;
    }
  }
  // auch ASCII-Runs >= 6 melden
  let run = '', rstart = 0, printed = 0;
  for (let p = 0; p < out.length; p++) {
    const b = out[p];
    if (b >= 32 && b < 127) { if (!run) rstart = p; run += String.fromCharCode(b); }
    else {
      if (run.length >= 10) { console.log('   [D' + i + '] 0x' + rstart.toString(16) + ' "' + run.slice(0, 70) + '"'); printed++; if (printed > 4) break; }
      run = '';
    }
  }
}
console.log('Treffer (Schluesselwoerter): ' + found);
