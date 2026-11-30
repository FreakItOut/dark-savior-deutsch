// pattern507b.js — Die kombinierte Musterjagd (sauber): die Bytes + die Stride-2/4-Phasen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

const CAND = ['D_SAVIOR/PROGRAM.507', 'D_SAVIOR/PROGRAM.508', 'D_SAVIOR/PROGRAM.509', 'D_SAVIOR/PROGRAM.517',
  'D_SAVIOR/PROGRAM.514', 'D_SAVIOR/PROGRAM.515', 'D_SAVIOR/PROGRAM.496', 'D_SAVIOR/PROGRAM.495'];

function checkWhat(g) {
  if (g(0) === 0) return false;
  if (!(g(0) === g(21))) return false;
  if (!(g(3) === g(9) && g(9) === g(12) && g(12) === g(17))) return false;
  if (!(g(2) === g(6) && g(6) === g(11))) return false;
  if (!(g(5) === g(15))) return false;
  if (!(g(4) === g(8) && g(8) === g(13) && g(13) === g(18))) return false;
  if (!(g(1) === g(10))) return false;
  if (g(4) === g(0) || g(3) === g(4) || g(2) === g(4)) return false;
  const grp = [g(0), g(1), g(2), g(3), g(4), g(6), g(9), g(14), g(19), g(20), g(21), g(22), g(23)];
  return new Set(grp).size >= 12;
}
function checkSounded(g) {
  if (g(0) === 0) return false;
  if (!(g(4) === g(6))) return false;
  if (!(g(5) === g(11) && g(11) === g(20))) return false;
  if (!(g(3) === g(17))) return false;
  if (!(g(7) === g(12) && g(12) === g(14))) return false;
  if (!(g(1) === g(16))) return false;
  if (g(4) === g(7) || g(5) === g(7)) return false;
  const grp = [g(0), g(2), g(8), g(9), g(10), g(13), g(15), g(18), g(19), g(21), g(22)];
  return new Set(grp).size >= 10;
}
function checkQuake(g) {
  if (g(0) === 0) return false;
  if (!(g(1) === g(10) && g(10) === g(14) && g(14) === g(20))) return false;
  if (!(g(5) === g(8) && g(8) === g(16))) return false;
  if (!(g(6) === g(9) && g(9) === g(12))) return false;
  if (!(g(3) === g(11))) return false;
  if (!(g(13) === g(22))) return false;
  if (g(1) === g(6) || g(5) === g(6)) return false;
  const grp = [g(0), g(2), g(4), g(7), g(15), g(17), g(18), g(19), g(21), g(23)];
  return new Set(grp).size >= 9;
}

for (const FILE of CAND) {
  for (const [tag, fsm] of [['EU', eu], ['FR', fr]]) {
    let b;
    try { b = fsm.readFile(FILE); } catch (e) { continue; }
    // die Modes: die Byte-Extraktions-Formeln
    const modes = [
      { tag: 'byte', get: (o, k) => b[o + k], step: 1 },
      { tag: 's2e', get: (o, k) => b[o + k * 2], step: 2 },
      { tag: 's2o', get: (o, k) => b[o + 1 + k * 2], step: 2 },
      { tag: 's4a', get: (o, k) => b[o + k * 4], step: 4 },
      { tag: 's4b', get: (o, k) => b[o + 1 + k * 4], step: 4 },
      { tag: 's4c', get: (o, k) => b[o + 2 + k * 4], step: 4 },
      { tag: 's4d', get: (o, k) => b[o + 3 + k * 4], step: 4 },
    ];
    for (const mode of modes) {
      const lim = b.length - 30 * mode.step;
      for (let off = 0; off < lim; off++) {
        const g = k => mode.get(off, k);
        if (g(0) === 0) { off += 0; continue; }
        let hit = null;
        if (checkWhat(g)) hit = 'What was that just now?';
        else if (checkSounded(g)) hit = 'Sounded like a monster!';
        else if (checkQuake(g)) hit = "Wasn't it an earthquake?";
        if (hit) {
          console.log('HIT ' + FILE + ' ' + tag + ' ' + mode.tag + ' @' + off + ' [' + hit + ']');
          console.log('   ' + Array.from({ length: 24 }, (_, k) => g(k).toString(16).padStart(2, '0')).join(' '));
        }
      }
    }
  }
}
console.log('fertig');
