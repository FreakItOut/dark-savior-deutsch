// greedyhunt.js — Greedy-Subsequenz-Scan: die Equalitäts-Klassen-Muster mit Gap-Toleranz
// "What was that just now?": Klassen sp(4,8,13,18) a(2,6,11) t(3,9,12,17) h(1,10) s(7,16)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

// Klassen-Maps: die Position → die Klassen-ID (die gleichen Buchstaben = die gleiche ID)
// W=hauptgedacht separat (gross); die Klassen = 'a','t','sp','h','s' + die Singles
const PAT_WHAT = [
  'W', 'h', 'a', 't', 'sp', 'w2', 'a', 's', 'sp', 't', 'h', 'a', 't', 'sp', 'j', 'u', 's', 't', 'sp', 'n', 'o', 'w2', '?',
];
const PAT_SOUNDED = [
  'S', 'o', 'u', 'n', 'd', 'e', 'd', 'sp', 'l', 'i', 'k', 'e', 'sp', 'a', 'sp', 'm', 'o', 'n', 's', 't', 'e', 'r', '!',
];
const PAT_QUAKE = [
  'W', 'a', 's', 'n', "'", 't', 'sp', 'i', 't', 'sp', 'a', 'n', 'sp', 'e', 'a', 'r', 't', 'h', 'q', 'u', 'a', 'k', 'e', '?',
];
const MAXGAP = 20;

function greedyScan(b, pat, st, en) {
  const hits = [];
  for (let i = st; i < en - pat.length * MAXGAP && i < b.length; i++) {
    if (b[i] === 0) continue;
    const val = {};   // Klasse → Byte
    const used = {};  // Byte → true
    let j = i, ok = true;
    for (let p = 0; p < pat.length && ok; p++) {
      const cls = pat[p];
      if (val[cls] !== undefined) {
        // suche val[cls] ab j (Gap <= MAXGAP)
        let found = -1;
        for (let jj = j; jj < Math.min(j + MAXGAP, b.length); jj++) {
          if (b[jj] === val[cls]) { found = jj; break; }
        }
        if (found < 0) ok = false; else { j = found + 1; }
      } else {
        // neue Klasse: ein neues Byte (≠ 0, ≠ den benutzten Klassen-Werten)
        let found = -1;
        for (let jj = j; jj < Math.min(j + MAXGAP, b.length); jj++) {
          const v = b[jj];
          if (v !== 0 && !used[v]) { found = jj; break; }
        }
        if (found < 0) ok = false; else { val[cls] = b[found]; used[b[found]] = true; j = found + 1; }
      }
    }
    if (ok) hits.push({ i, val });
  }
  return hits;
}

const CAND = ['D_SAVIOR/PROGRAM.507', 'D_SAVIOR/PROGRAM.508', 'D_SAVIOR/PROGRAM.509', 'D_SAVIOR/PROGRAM.517',
  'D_SAVIOR/PROGRAM.514', 'D_SAVIOR/PROGRAM.515', 'D_SAVIOR/PROGRAM.496', 'D_SAVIOR/PROGRAM.495', 'D_SAVIOR/PROGRAM.024'];
for (const FILE of CAND) {
  for (const [tag, fsm] of [['EU', eu], ['FR', fr]]) {
    let b;
    try { b = fsm.readFile(FILE); } catch (e) { continue; }
    let h1 = greedyScan(b, PAT_WHAT, 0, b.length);
    let h2 = greedyScan(b, PAT_SOUNDED, 0, b.length);
    let h3 = greedyScan(b, PAT_QUAKE, 0, b.length);
    if (h1.length || h2.length || h3.length) {
      console.log(FILE + ' ' + tag + ': What=' + h1.length + ' Sounded=' + h2.length + ' Quake=' + h3.length);
      for (const h of h1.slice(0, 3)) {
        console.log('   What @' + h.i + ' Klassen-Bytes: ' + Object.entries(h.val).map(([c, v]) => c + '=' + v.toString(16)).join(' '));
      }
      for (const h of h2.slice(0, 3)) {
        console.log('   Sounded @' + h.i + ': ' + Object.entries(h.val).map(([c, v]) => c + '=' + v.toString(16)).join(' '));
      }
      for (const h of h3.slice(0, 3)) {
        console.log('   Quake @' + h.i + ': ' + Object.entries(h.val).map(([c, v]) => c + '=' + v.toString(16)).join(' '));
      }
    }
  }
}
console.log('fertig');
