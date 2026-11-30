// plaintext_hunt2.js — Known-Plaintext mit CHAR-STRIDE (1,2,3,4,6,8) — der Text ist interleaved!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const dsEntry = eu.readDir(20).find(e => e.name.toUpperCase() === 'D_SAVIOR');
const files = eu.readDir(dsEntry.extent).filter(e => !e.dir && e.size > 5000).map(e => 'D_SAVIOR/' + e.name);
files.push('0BOOT.BIN');

// "What was that just now?" (24): w0=w22, t(3,7,11,17), a(2,6,10), s(5,12,15), sp(4,8,13,18), h(1,9,16)
function checkWhat(w) {
  if (w[0] !== w[22]) return false;
  if (!(w[3] === w[7] && w[7] === w[11] && w[11] === w[17])) return false;
  if (!(w[2] === w[6] && w[6] === w[10])) return false;
  if (!(w[5] === w[12] && w[12] === w[15])) return false;
  if (!(w[4] === w[8] && w[8] === w[13] && w[13] === w[18])) return false;
  if (!(w[1] === w[9] && w[9] === w[16])) return false;
  // n(3), space(4), w(0), a(2), s(5), h(1) alle verschieden + j,w-Sonderzeichen
  if (w[3] === w[4] || w[0] === w[4]) return false;
  if (w[1] === w[2] || w[6] === w[5]) return false;
  const grp = [w[0], w[1], w[2], w[3], w[4], w[6], w[9], w[14], w[19], w[20], w[21], w[23]];
  if (new Set(grp).size < 11) return false;
  return true;
}
// "Wasn't it an earthquake?" (24): a(1,10,14,20), t(5,8,16), sp(6,9,12), n(3,11), e(13,22)
function checkQuake(w) {
  if (!(w[1] === w[10] && w[10] === w[14] && w[14] === w[20])) return false;
  if (!(w[5] === w[8] && w[8] === w[16])) return false;
  if (!(w[6] === w[9] && w[9] === w[12])) return false;
  if (!(w[3] === w[11])) return false;
  if (!(w[13] === w[22])) return false;
  if (w[1] === w[6] || w[5] === w[6]) return false;
  const grp = [w[0], w[2], w[4], w[7], w[15], w[17], w[18], w[19], w[21], w[23]];
  if (new Set(grp).size < 9) return false;
  return true;
}
// "Sounded like a monster!" (23): d(4,6), e(5,11,20), n(3,17), sp(7,12,14), o(1,16)
function checkSounded(w) {
  if (!(w[4] === w[6])) return false;
  if (!(w[5] === w[11] && w[11] === w[20])) return false;
  if (!(w[3] === w[17])) return false;
  if (!(w[7] === w[12] && w[12] === w[14])) return false;
  if (!(w[1] === w[16])) return false;
  if (w[4] === w[7] || w[5] === w[7]) return false;
  const grp = [w[0], w[2], w[8], w[9], w[10], w[13], w[15], w[18], w[19], w[21], w[22]];
  if (new Set(grp).size < 10) return false;
  return true;
}

const results = [];
for (const FILE of files) {
  let b;
  try { b = eu.readFile(FILE); } catch (e) { continue; }
  for (const step of [1, 2, 3, 4, 6, 8]) {
    for (let phase = 0; phase < step; phase++) {
      const lim = b.length - 26 * step;
      for (let off = phase; off < lim; off++) {
        const g = k => b[off + k * step];
        const w0 = g(0);
        if (w0 === 0) continue; // 'W'/Start ≠ 0
        const w = Array.from({ length: 24 }, (_, k) => g(k));
        if (checkWhat(w)) results.push({ FILE, step, phase, off, phrase: 'What was that just now?', bytes: w.slice(0, 24) });
        if (checkQuake(w)) results.push({ FILE, step, phase, off, phrase: "Wasn't it an earthquake?", bytes: w.slice(0, 24) });
        if (checkSounded(w)) results.push({ FILE, step, phase, off, phrase: 'Sounded like a monster!', bytes: w.slice(0, 23) });
      }
    }
  }
}
console.log('Known-Plaintext-Treffer (char-stride): ' + results.length);
for (const r of results.slice(0, 40)) {
  console.log('  ' + r.FILE + ' step' + r.step + ' phase' + r.phase + ' @' + r.off + ' [' + r.phrase + ']');
  console.log('    bytes: ' + r.bytes.map(v => v.toString(16).padStart(2, '0')).join(' '));
}
