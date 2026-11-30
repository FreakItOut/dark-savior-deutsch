// hunt_anchor.js — Suche Ankerphrasen als Byte-Diff-Muster (linear-ASCII-Hypothese)
// "Vite"  → Diffs +19 +11 -15
// "Garian"→ +26 -17 +1 -10 +5
// "quoi"  → +14 -6 -6
// EU-Analog: "Hurry" → +13 +3 0 +7 ; "dream" → +3 -9 +13 +8
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');

const discs = [
  ['EU', path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')],
  ['FR', path.join(ROOT, '_work', 'fr_track1.bin')],
  ['JP', path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')],
];

// Muster: Folge von Byte-Diffs quellenlos (nur relative Diffs)
const anchors = [
  ['Vite   ', [19, 11, -15]],
  ['Garian ', [26, -17, 1, -10, 5]],
  ['quoi   ', [14, -6, -6]],
  ['Nick   ', [39, -5, -8]],
  ['HurryEU', [13, 3, 0, 7]],
  ['dreamEU', [3, -9, 13, 8]],
  ['youEU  ', [-6, 10, 10]], // y,o,u
];

for (const [tag, p] of discs) {
  const f = makeFsm(fs.readFileSync(p));
  console.log('=== ' + tag + ' ===');
  const dsEntry = f.readDir(20).find(e => e.name.toUpperCase() === 'D_SAVIOR');
  const files = f.readDir(dsEntry.extent).filter(e => !e.dir && e.size > 5000);
  for (const e of files) {
    const b = f.readFile('D_SAVIOR/' + e.name);
    for (const [name, diffs] of anchors) {
      for (let i = 0; i + diffs.length < b.length; i++) {
        let ok = true;
        for (let k = 0; k < diffs.length; k++) {
          let d = (b[i + k + 1] - b[i + k]) | 0; // -255..255
          if (d < -128) d += 256; if (d > 128) d -= 256;   // Modulo
          if (d !== diffs[k]) { ok = false; break; }
        }
        if (ok) {
          const hexs = Array.from({ length: diffs.length + 1 }, (_, k) => b[i + k].toString(16).padStart(2, '0')).join(' ');
          console.log('  HIT ' + e.name + ' @' + i + '  [' + name + ']  bytes: ' + hexs);
        }
      }
    }
  }
}
console.log('Fertig.');
