// plaintext_hunt3.js — Optimierte Known-Plaintext-Suche (Early-Exit, 513 übersprungen)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const dsEntry = eu.readDir(20).find(e => e.name.toUpperCase() === 'D_SAVIOR');
const files = eu.readDir(dsEntry.extent).filter(e => !e.dir && e.size > 5000 && e.size < 500000).map(e => 'D_SAVIOR/' + e.name);
files.push('0BOOT.BIN');

function checkWhat(w) {
  if (w[0] !== w[22]) return false;
  if (!(w[3] === w[7] && w[7] === w[11] && w[11] === w[17])) return false;
  if (!(w[2] === w[6] && w[6] === w[10])) return false;
  if (!(w[5] === w[12] && w[12] === w[15])) return false;
  if (!(w[1] === w[9] && w[9] === w[16])) return false;
  if (w[3] === w[4] || w[0] === w[4] || w[1] === w[2] || w[6] === w[5]) return false;
  const grp = [w[0], w[1], w[2], w[3], w[4], w[6], w[9], w[14], w[19], w[20], w[21], w[23]];
  return new Set(grp).size >= 11;
}
function checkQuake(w) {
  if (!(w[1] === w[10] && w[10] === w[14] && w[14] === w[20])) return false;
  if (!(w[5] === w[8] && w[8] === w[16])) return false;
  if (!(w[6] === w[9] && w[9] === w[12])) return false;
  if (!(w[3] === w[11])) return false;
  if (!(w[13] === w[22])) return false;
  if (w[1] === w[6] || w[5] === w[6]) return false;
  const grp = [w[0], w[2], w[4], w[7], w[15], w[17], w[18], w[19], w[21], w[23]];
  return new Set(grp).size >= 9;
}
function checkSounded(w) {
  if (!(w[4] === w[6])) return false;
  if (!(w[5] === w[11] && w[11] === w[20])) return false;
  if (!(w[3] === w[17])) return false;
  if (!(w[7] === w[12] && w[12] === w[14])) return false;
  if (!(w[1] === w[16])) return false;
  if (w[4] === w[7] || w[5] === w[7]) return false;
  const grp = [w[0], w[2], w[8], w[9], w[10], w[13], w[15], w[18], w[19], w[21], w[22]];
  return new Set(grp).size >= 10;
}

const results = [];
for (const FILE of files) {
  let b;
  try { b = eu.readFile(FILE); } catch (e) { continue; }
  for (const step of [1, 2, 3, 4, 6, 8]) {
    for (let phase = 0; phase < step; phase++) {
      const lim = b.length - 26 * step;
      for (let off = phase; off < lim; off++) {
        // Early-Exit: die Leerzeichen-Vierfach-Kette von "What..." zuerst
        const s4 = b[off + 4 * step], s8 = b[off + 8 * step];
        if (s4 !== s8 || s4 === 0) continue;
        if (b[off + 13 * step] !== s4 || b[off + 18 * step] !== s4) continue;
        const w = Array.from({ length: 24 }, (_, k) => b[off + k * step]);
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
