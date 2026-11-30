// ssfinddialog.js — Die Dialogsuche ueber ALLE D_SAVIER/PROGRAM-Dateien
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const typed = 'Though.....the rumor has it....that one of the team membe';
const n = typed.length;
// Die Gleichheits-Matrix vorbereiten: die Paare, die gleich sein muessen
const eqPairs = [];
const nePairs = [];
for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
  (typed[i] === typed[j] ? eqPairs : nePairs).push([i, j]);
}
function check(b, s, stride) {
  for (const [i, j] of eqPairs) if (b[s + stride * i] !== b[s + stride * j]) return false;
  for (const [i, j] of nePairs) if (b[s + stride * i] === b[s + stride * j]) return false;
  return true;
}

// Die D_SAVIOR-Dateiliste
const files = eu.readDir ? null : null;
let dir;
try { dir = eu.listDir ? eu.listDir('D_SAVIOR') : null; } catch (e) { dir = null; }
// Fallback: die PROGRAM-Namen direkt probieren
const names = [];
for (let i = 0; i < 600; i++) names.push('PROGRAM.' + String(i).padStart(3, '0'));
console.log('Die Pruefung von ' + names.length + ' PROGRAM-Dateien...');
let hits = 0, checked = 0;
for (const name of names) {
  let b;
  try { b = eu.readFile('D_SAVIOR/' + name); } catch (e) { continue; }
  if (!b || b.length < 100) continue;
  checked++;
  for (let stride = 1; stride <= 4; stride++) {
    for (let off = 0; off < stride; off++) {
      for (let s = off; s + stride * n <= b.length; s++) {
        // Der Vor-Filter: die erste Dot-Gruppe (Pos 6..10) = gleich
        if (b[s + stride * 6] !== b[s + stride * 7]) continue;
        if (b[s + stride * 7] !== b[s + stride * 8]) continue;
        if (check(b, s, stride)) {
          console.log('TREFFER: ' + name + ' stride' + stride + ' off' + off + ' @0x' + s.toString(16));
          hits++;
        }
      }
    }
  }
}
console.log('Geprueft: ' + checked + ' Dateien, Treffer: ' + hits);
