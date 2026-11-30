// r208a.js — 4bpp-Fontsuche (8x16 = 64 B, 8x8 = 32 B)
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
// 4bpp: row = width/2 bytes
function glyphInk(B, off, w, h) {
  let n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w / 2; x++) {
    const b = B[off + y * (w / 2) + x] || 0;
    if (b >> 4) n++; if (b & 0xF) n++;
  }
  return n;
}
function bottomOnly(B, off, w, h) {
  for (let y = 0; y < h - 5; y++) for (let x = 0; x < w / 2; x++) if (B[off + y * (w / 2) + x]) return false;
  return true;
}
const cands = [];
for (const [w, h, stride] of [[8, 16, 64], [16, 16, 128], [8, 8, 32]]) {
  for (const f of files) {
    let B;
    try { B = EU.readFile(f.path); } catch (e) { continue; }
    for (let i = 0; i + 0x5b * stride <= B.length; i++) {
      const d = i + 0x38 * stride;
      if (!bottomOnly(B, d, w, h)) continue;
      const di = glyphInk(B, d, w, h);
      if (di < 2 || di > 14) continue;
      let ok = true; const sig = [];
      for (let c = 0x41; c <= 0x5a; c++) {
        const n = glyphInk(B, i + c * stride, w, h);
        if (n < 12 || n > 140) { ok = false; break; }
        sig.push(n + ':' + B.slice(i + c * stride, i + c * stride + 8).toString('hex'));
      }
      if (!ok || new Set(sig).size !== 26) continue;
      cands.push({ w, h, path: f.path, off: i, dotInk: di });
      if (cands.length >= 12) break;
    }
    if (cands.length >= 12) break;
  }
  if (cands.length >= 12) break;
}
console.log('Kandidaten: ' + cands.length);
for (const c of cands) console.log('  ' + c.w + 'x' + c.h + '  ' + c.path + ' @0x' + c.off.toString(16) + '  Punkt-Ink=' + c.dotInk);
