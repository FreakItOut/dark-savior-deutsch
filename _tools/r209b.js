// r209b.js — Fontsuche mit variabler Hoehe (8..16) und 1bpp
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
function listDir(lba, prefix) {
  const out = [];
  for (const e of EU.readDir(lba)) {
    if (!e.name || e.name === '.' || e.name === '..') continue;
    if (e.name.charCodeAt(0) === 0) continue;
    if (e.dir) out.push(...listDir(e.extent, prefix + e.name + '/'));
    else out.push({ path: prefix + e.name, size: e.size });
  }
  return out;
}
const files = listDir(20, '').filter(f => !f.path.startsWith('DS_CDDA'));
const rowsOf = (B, off, h) => { const r = []; for (let y = 0; y < h; y++) r.push(B[off + y] || 0); return r; };
const inkOf = r => r.reduce((a, v) => a + (v.toString(2).split('1').length - 1), 0);
const isDot = (B, off, h) => {
  const r = rowsOf(B, off, h), t = inkOf(r);
  if (t < 2 || t > 10) return false;
  for (let y = 0; y < h - 4; y++) if (r[y]) return false;
  return true;
};
const isLetter = (B, off, h) => {
  const r = rowsOf(B, off, h), t = inkOf(r);
  if (t < 10 || t > 55) return false;
  return r[0] === 0;
};
for (let h = 8; h <= 16; h++) {
  for (const f of files) {
    let B;
    try { B = EU.readFile(f.path); } catch (e) { continue; }
    for (let i = 0; i + 0x5b * h <= B.length; i++) {
      if (!isDot(B, i + 0x38 * h, h)) continue;
      let ok = true;
      for (let c = 0x41; c <= 0x5a; c++) if (!isLetter(B, i + c * h, h)) { ok = false; break; }
      if (!ok) continue;
      // Zusaetzlich: Apostroph 0x31 klein, nur oben
      const ap = rowsOf(B, i + 0x31 * h, h);
      const ai = inkOf(ap);
      if (ai < 1 || ai > 10) continue;
      let topOnly = true;
      for (let y = Math.floor(h / 2); y < h; y++) if (ap[y]) { topOnly = false; break; }
      if (!topOnly) continue;
      console.log('h=' + h + '  ' + f.path + ' @0x' + i.toString(16));
      for (const c of [0x2b, 0x31, 0x36, 0x38, 0x41]) {
        console.log('   0x' + c.toString(16) + ': ' + rowsOf(B, i + c * h, h).map(v => v.toString(16).padStart(2, '0')).join(' '));
      }
      process.exit(0);
    }
  }
}
console.log('kein Treffer');
