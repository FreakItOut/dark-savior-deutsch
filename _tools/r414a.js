// r414a.js — 16-Bit-Texttabellen suchen (u16-Werte im ASCII-Bereich)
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
function scan(buf, tag) {
  let best = [];
  let run = 0, start = 0;
  for (let p = 0; p + 1 < buf.length; p += 2) {
    const v = buf.readUInt16BE(p);
    const ok = v >= 0x20 && v < 0x7f || v === 0 || v === 0x0a || v === 0x0d;
    if (ok) { if (run === 0) start = p; run++; }
    else { if (run >= 12) best.push([start, run]); run = 0; }
  }
  if (run >= 12) best.push([start, run]);
  if (best.length) {
    console.log(tag + ': ' + best.length + ' Tabellen');
    for (const [s, n] of best.slice(0, 6)) {
      let t = '';
      for (let k = 0; k < Math.min(n, 20); k++) { const v = buf.readUInt16BE(s + k * 2); t += v === 0 ? '|' : String.fromCharCode(v); }
      console.log('   0x' + s.toString(16) + '  ' + n + ' Werte  "' + t + '"');
    }
  }
}
for (const name of files) {
  if (!/PROGRAM\.(49[0-9]|50[0-9]|51[0-9])$/.test(name) && name !== '0BOOT.BIN') continue;
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  scan(d, name);
}
