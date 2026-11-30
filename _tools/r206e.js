// r206e.js — verbesserte Fontsuche (beide Strides, ohne Fruehabbruch)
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
  if (t < 2 || t > 8) return false;
  for (let y = 0; y < h - 3; y++) if (r[y] !== 0) return false;
  return true;
};
const isLetter = (B, off, h) => {
  const r = rowsOf(B, off, h), t = inkOf(r);
  if (t < 8 || t > 45) return false;
  return r[0] === 0 && r[h - 1] === 0;
};
const cands = [];
for (const stride of [32]) {
  for (const f of files) {
    let B;
    try { B = EU.readFile(f.path); } catch (e) { continue; }
    for (let i = 0; i + 0x5b * stride <= B.length; i++) {
      if (!isDot(B, i + 0x38 * stride, stride)) continue;
      let ok = true, sig = [];
      for (let c = 0x41; c <= 0x5a; c++) {
        if (!isLetter(B, i + c * stride, stride)) { ok = false; break; }
        sig.push(rowsOf(B, i + c * stride, stride).join(','));
      }
      if (!ok) continue;
      if (new Set(sig).size !== 26) continue;
      cands.push({ stride, path: f.path, off: i });
      if (cands.length >= 20) break;
    }
    if (cands.length >= 20) break;
  }
  if (cands.length >= 20) break;
}
console.log('Kandidaten: ' + cands.length);
for (const c of cands) console.log('  stride=' + c.stride + '  ' + c.path + ' @0x' + c.off.toString(16));
