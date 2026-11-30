// r229a.js — Dateien mit vielen Zeigern in den Bereich 0x2FA000..0x300000 zaehlen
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
const res = [];
for (const name of files) {
  let d; try { d = F.readFile(name); } catch (e) { continue; }
  let n = 0, n4 = 0;
  for (let o = 0; o + 4 <= d.length; o += 4) { const v = d.readUInt32BE(o); if (v >= 0x2FA000 && v < 0x300000) n4++; }
  for (let o = 0; o + 4 <= d.length; o++) { const v = d.readUInt32BE(o); if (v >= 0x2FA000 && v < 0x2FB000) n++; }
  if (n4 || n) res.push({ name, n4, n, size: d.length });
}
res.sort((a, b) => b.n4 - a.n4);
for (const r of res.slice(0, 15)) console.log(r.name.padEnd(26) + ' 4-aligned=' + String(r.n4).padStart(6) + '  any=' + String(r.n).padStart(6) + '  Groesse=' + r.size);
