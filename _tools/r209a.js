// r209a.js — gezielte Suche: 8x16-1bpp-Font mit '!'(0x2B), '\''(0x31), ','(0x36), '.'(0x38)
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
const rowInk = v => v.toString(2).split('1').length - 1;
const inkOf = rows => rows.reduce((a, v) => a + rowInk(v), 0);
for (const f of files) {
  let B;
  try { B = EU.readFile(f.path); } catch (e) { continue; }
  for (let i = 0; i + 0x5b * 16 <= B.length; i++) {
    const g = c => { const r = []; for (let y = 0; y < 16; y++) r.push(B[i + c * 16 + y] || 0); return r; };
    const ap = g(0x31);
    const ai = inkOf(ap);
    if (ai < 1 || ai > 8) continue;
    let topOnly = true;
    for (let y = 6; y < 16; y++) if (ap[y]) { topOnly = false; break; }
    if (!topOnly) continue;
    const ex = g(0x2b);
    const ei = inkOf(ex);
    if (ei < 5 || ei > 22) continue;
    if (ex[0] === 0) continue;
    const co = g(0x36);
    const ci = inkOf(co);
    if (ci < 2 || ci > 12) continue;
    const do_ = g(0x38);
    const di = inkOf(do_);
    if (di < 2 || di > 12) continue;
    let dTop = true;
    for (let y = 0; y < 10; y++) if (do_[y]) { dTop = false; break; }
    if (!dTop) continue;
    console.log(f.path + ' @0x' + i.toString(16));
    for (const c of [0x2b, 0x31, 0x36, 0x38]) console.log('   0x' + c.toString(16) + ': ' + g(c).map(v => v.toString(16).padStart(2, '0')).join(' '));
    process.exit(0);
  }
}
console.log('kein Treffer');
