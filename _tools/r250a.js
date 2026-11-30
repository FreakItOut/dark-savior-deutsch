// r250a.js — 16-Bit-ASCII-Texttabellen in allen Dateien finden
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

function scan16(d) {
  // findet Runs von 16-Bit-ASCII (nur unteres Byte belegt), beide Ausrichtungen
  const res = [];
  for (const align of [0, 1]) {
    let s = '', st = -1;
    for (let i = align; i + 1 < d.length; i += 2) {
      const c = d[i], hi = d[i + 1];
      if (hi === 0 && ((c >= 32 && c < 127) || c === 10 || c === 13)) {
        if (st < 0) st = i;
        s += (c === 10 ? '|' : c === 13 ? '' : String.fromCharCode(c));
      } else {
        if (s.length >= 6) res.push([st, s]);
        s = ''; st = -1;
      }
    }
    if (s.length >= 6) res.push([st, s]);
  }
  return res.sort((a, b) => b[1].length - a[1].length);
}
let total = 0;
const summary = [];
for (const name of files) {
  let d; try { d = F.readFile(name); } catch (e) { continue; }
  const r = scan16(d);
  if (r.length >= 3) {
    summary.push({ name, n: r.length, best: r[0][1].length, sample: r[0][1].slice(0, 50), off: r[0][0] });
  }
}
summary.sort((a, b) => b.n - a.n);
for (const s of summary.slice(0, 30)) console.log(s.name.padEnd(26) + ' Strings=' + String(s.n).padStart(4) + '  laengster=' + String(s.best).padStart(5) + '  @0x' + s.off.toString(16) + '  ' + JSON.stringify(s.sample));
console.log('Dateien mit 16-Bit-Text: ' + summary.length);
