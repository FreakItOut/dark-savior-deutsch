// r252a.js — 16-Bit-Texttabellen (u16-Laenge + 16-Bit-BE-Zeichen) in allen Dateien finden
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(F.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(F.readDir(20), '');

function scan(d) {
  const out = [];
  for (let p = 0; p + 4 < d.length; p++) {
    const L = d.readUInt16BE(p);
    if (L < 6 || L > 500 || (L & 1)) continue;
    if (p + 2 + L > d.length) continue;
    let s = '', ok = true, letters = 0, spaces = 0;
    for (let k = 0; k < L; k += 2) {
      const hi = d[p + 2 + k], c = d[p + 2 + k + 1];
      if (hi !== 0) { ok = false; break; }
      if (c >= 0x20 && c < 0x7f) { s += String.fromCharCode(c); if (/[A-Za-z]/.test(String.fromCharCode(c))) letters++; if (c === 0x20) spaces++; }
      else if (c === 10) s += '|';
      else if (c === 13) s += '';
      else { ok = false; break; }
    }
    if (!ok) continue;
    if (letters < 3 || spaces < 1) continue;
    // Terminator pruefen
    if (p + 2 + L + 1 < d.length) {
      const t = d.readUInt16BE(p + 2 + L);
      if (t !== 0) continue;
    }
    out.push({ off: p, s });
    p += 2 + L;
  }
  return out;
}
let total = 0;
const perFile = [];
for (const name of files) {
  let d; try { d = F.readFile(name); } catch (e) { continue; }
  const r = scan(d);
  if (r.length) { perFile.push({ name, r }); total += r.length; }
}
console.log('Dateien mit Text: ' + perFile.length + '   Strings gesamt: ' + total);
for (const { name, r } of perFile) {
  console.log('\n=== ' + name + '  (' + r.length + ')');
  for (const e of r.slice(0, 40)) console.log('  0x' + e.off.toString(16).padStart(6, '0') + ': ' + JSON.stringify(e.s));
  if (r.length > 40) console.log('  ... ' + (r.length - 40) + ' weitere');
}
