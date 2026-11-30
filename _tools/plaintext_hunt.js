// plaintext_hunt.js — Known-Plaintext: "What was that just now?" Muster-Suche über ALLE Files
// Das Wiederholungsmuster ist charset-unabhängig eindeutig:
//   w(0)=w(22), t(3)=t(7)=t(11)=t(17), a(2)=a(6)=a(10), s(5)=s(12)=s(15), space(4)=space(8)=space(13)=space(18)
// Zweite Phrase: "Sounded like a monster!" — D(0)=D(16)? s(1)=s(13)? d(2)=d(5)=d(11)?
//   "Sounded like a monster!": S-o-u-n-d-e-d-space-l-i-k-e-space-a-space-m-o-n-s-t-e-r-!
//   d an 2,5,11; e an 4,10; n an 3,14,15; space an 7,12,14
// Dritte: "Wasn't it an earthquake?" — W(0)=W(10)? a(1)=a(16)=a(19)? t(3)=t(22)?
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const dsEntry = eu.readDir(20).find(e => e.name.toUpperCase() === 'D_SAVIOR');
const files = eu.readDir(dsEntry.extent).filter(e => !e.dir && e.size > 5000).map(e => 'D_SAVIOR/' + e.name);
files.push('0BOOT.BIN');

// Muster 1: "What was that just now?" (24 chars)
function checkWhat(w) {
  if (w[0] !== w[22]) return false;
  if (!(w[3] === w[7] && w[7] === w[11] && w[11] === w[17])) return false;
  if (!(w[2] === w[6] && w[6] === w[10])) return false;
  if (!(w[5] === w[12] && w[12] === w[15])) return false;
  if (!(w[4] === w[8] && w[8] === w[13] && w[13] === w[18])) return false;
  if (!(w[1] === w[9] && w[9] === w[16])) return false;
  // Alle 7 Gruppen verschieden voneinander
  const grp = [w[0], w[1], w[2], w[3], w[4], w[6], w[9], w[14], w[19], w[20], w[21], w[23]];
  return new Set(grp).size >= 11;
}
// Muster 2: "Sounded like a monster!" (23 chars)
function checkSounded(w) {
  if (!(w[2] === w[5] && w[5] === w[11])) return false;       // d
  if (!(w[4] === w[10])) return false;                        // e
  if (!(w[3] === w[14] && w[14] === w[15])) return false;     // n
  if (!(w[7] === w[12] && w[12] === w[14] - 1 + 1 && w[7] === w[14])) return false; // spaces 7,12 und 14?? — Achtung: space an 7,12 und... "Sounded like a monster!": S(0)o(1)u(2)n(3)d(4)e(5)d(6) (7)l(8)i(9)k(10)e(11) (12)a(13) (14)m(15)o(16)n(17)s(18)t(19)e(20)r(21)!(22)
  return false; // korrigiert unten
}
// Korrekte Indizes für "Sounded like a monster!":
// S0 o1 u2 n3 d4 e5 d6 sp7 l8 i9 k10 e11 sp12 a13 sp14 m15 o16 n17 s18 t19 e20 r21 !22
function checkSounded2(w) {
  if (!(w[4] === w[6] && w[6] === w[11] - 0)) return false; // d4=d6? nein: d an 4,6 und e an 5,11? "Sounded" = S-o-u-n-d-e-d: d an 4 und 6, e an 5!
  if (!(w[4] === w[6])) return false;                        // d(4)=d(6)
  if (!(w[5] === w[11])) return false;                       // e(5)=e(11)
  if (!(w[3] === w[17])) return false;                       // n(3)=n(17)
  if (!(w[7] === w[12] && w[12] === w[14])) return false;    // space 7,12,14
  if (!(w[20] === w[5])) return false;                       // e(20)=e(5)
  const grp = [w[0], w[1], w[2], w[8], w[9], w[10], w[13], w[15], w[18], w[19], w[21], w[22]];
  return new Set(grp).size >= 10;
}
// Muster 3: "Wasn't it an earthquake?" (24 chars)
// W0 a1 s2 n3 '4 t5 sp6 i7 t8 sp9 a10 n11 sp12 e13 a14 r15 t16 h17 q18 u19 a20 k21 e22 ?23
function checkQuake(w) {
  if (!(w[1] === w[10] && w[10] === w[14] && w[14] === w[20])) return false;  // a
  if (!(w[5] === w[8] && w[8] === w[16])) return false;                       // t
  if (!(w[6] === w[9] && w[9] === w[12])) return false;                       // space
  if (!(w[3] === w[11])) return false;                                        // n
  if (!(w[13] === w[22])) return false;                                       // e
  const grp = [w[0], w[2], w[4], w[7], w[15], w[17], w[18], w[19], w[21], w[23]];
  return new Set(grp).size >= 9;
}

const results = [];
for (const FILE of files) {
  let b;
  try { b = eu.readFile(FILE); } catch (e) { continue; }
  for (const step of [1, 2]) {
    const lim = b.length - 26 * step;
    for (let off = 0; off < lim; off++) {
      const g = k => b[off + k * step];
      if (checkWhat([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23].map(k => g(k)))) {
        results.push({ FILE, step, off, phrase: 'What was that just now?', bytes: Array.from({length:24}, (_,k) => g(k)) });
      }
      if (checkSounded2([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22].map(k => g(k)))) {
        results.push({ FILE, step, off, phrase: 'Sounded like a monster!', bytes: Array.from({length:23}, (_,k) => g(k)) });
      }
      if (checkQuake([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23].map(k => g(k)))) {
        results.push({ FILE, step, off, phrase: 'Wasn\'t it an earthquake?', bytes: Array.from({length:24}, (_,k) => g(k)) });
      }
    }
  }
}
console.log('Known-Plaintext-Treffer: ' + results.length);
for (const r of results.slice(0, 30)) {
  console.log('  ' + r.FILE + ' step' + r.step + ' @' + r.off + ' [' + r.phrase + ']');
  console.log('    bytes: ' + r.bytes.map(v => v.toString(16).padStart(2, '0')).join(' '));
}
