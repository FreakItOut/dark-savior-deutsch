// pattern507.js — Die Kombinierte Known-Plaintext-Musterjagd: "What was that just now?"
// a(2,6,11) + t(3,9,12,17) + space(4,8,13,18) + h(1,10) + w(0,21) + s(7,16)
// gesucht in EU.507/508/509/517/514/515 + 496 + 495 (die EU-basierten Kandidaten!)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

const CAND = ['D_SAVIOR/PROGRAM.507', 'D_SAVIOR/PROGRAM.508', 'D_SAVIOR/PROGRAM.509', 'D_SAVIOR/PROGRAM.517',
  'D_SAVIOR/PROGRAM.514', 'D_SAVIOR/PROGRAM.515', 'D_SAVIOR/PROGRAM.496', 'D_SAVIOR/PROGRAM.495'];

function checkWhat(seq, off) {
  const g = k => seq[off + k];
  if (off + 24 > seq.length) return false;
  const w0 = g(0);
  if (w0 === 0) return false;
  if (!(g(0) === g(21))) return false;                    // w
  if (!(g(3) === g(9) && g(9) === g(12) && g(12) === g(17))) return false; // t
  if (!(g(2) === g(6) && g(6) === g(11))) return false;   // a
  if (!(g(5) === g(12))) return false;                    // s(5)=s(12)?? nein: s(5)=s(15)
  if (!(g(5) === g(15))) return false;                    // s
  if (!(g(4) === g(8) && g(8) === g(13) && g(13) === g(18))) return false; // space
  if (!(g(1) === g(10))) return false;                    // h
  if (g(4) === w0 || g(3) === g(4)) return false;
  const grp = [g(0), g(1), g(2), g(3), g(4), g(6), g(9), g(14), g(19), g(20), g(21), g(22), g(23)];
  return new Set(grp).size >= 12;
}
// "Sounded like a monster!" (23): d(4,6), e(5,11,20), n(3,17), sp(7,12,14), o(1,16)
function checkSounded(seq, off) {
  const g = k => seq[off + k];
  if (off + 23 > seq.length) return false;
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
// "Wasn't it an earthquake?" (24): a(1,10,14,20), t(5,8,16), sp(6,9,12), n(3,11), e(13,22)
function checkQuake(seq, off) {
  const g = k => seq[off + k];
  if (off + 24 > seq.length) return false;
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
    // Die Such-Modi: die reinen Bytes + die Stride-2 (lo) + die Stride-4 (byte0/1/2/3)
    const modes = [];
    modes.push({ tag: 'byte', get: (o, k) => b[o + k] });
    for (const ph of [0, 1]) modes.push({ tag: 'stride2-' + ph, get: (o, k) => b[o + phase0(k, ph)] });
    function phase0(k, ph) { return (k + ph) * 2 + (0); }
    for (const mode of modes) {
      const lim = b.length - 30 * 4;
      for (let off = 0; off < lim; off++) {
        const seq = [];
        for (let k = 0; k < 24; k++) seq.push(mode.get(off, k));
        if (checkWhat(seq)) { console.log('HIT ' + FILE + ' ' + tag + ' ' + mode.tag + ' @' + off + ' [What was that just now?]'); console.log('   ' + seq.map(v => v.toString(16).padStart(2, '0')).join(' ')); }
        if (checkSounded(seq)) { console.log('HIT ' + FILE + ' ' + tag + ' ' + mode.tag + ' @' + off + ' [Sounded like a monster!]'); console.log('   ' + seq.slice(0, 23).map(v => v.toString(16).padStart(2, '0')).join(' ')); }
        if (checkQuake(seq)) { console.log('HIT ' + FILE + ' ' + tag + ' ' + mode.tag + ' @' + off + " [Wasn't it an earthquake?]"); console.log('   ' + seq.map(v => v.toString(16).padStart(2, '0')).join(' ')); }
      }
    }
  }
}
console.log('fertig');
