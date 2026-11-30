// hunt_wide.js — suche BE16- und LE16-ASCII-Muster ("quoi", "dream", "what did") in allen PROGRAM-Dateien EU/FR/JP
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discs = [
  ['EU', path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')],
  ['FR', path.join(ROOT, '_work', 'fr_track1.bin')],
  ['JP', path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')],
];
const labels = [381,396,397,398,438,439,495,496,505,506,507,508,509,514,515,517,'0BOOT.BIN'].map(l => String(l).match(/BIN/) ? l : 'D_SAVIOR/PROGRAM.' + l);

function find(b, pat) {
  const R = [];
  outer: for (let i = 0; i + pat.length <= b.length; i++) {
    for (let k = 0; k < pat.length; k++) if (b[i + k] !== pat[k]) continue outer;
    R.push(i);
    if (R.length > 8) break;
  }
  return R;
}
// BE16-Fragmente
function be(str) {
  return [...str].map(c => [0x00, c.charCodeAt(0)]).flat();
}
// LE16
function le(str) {
  return [...str].map(c => [c.charCodeAt(0), 0x00]).flat();
}

for (const [tag, p] of discs) {
  const f = makeFsm(fs.readFileSync(p));
  console.log('=== ' + tag + ' ===');
  const patterns = [
    ['BE"quoi"', be(' quoi')],
    ['BE"What', be('What ')],
    ['BE"dream', be('dream')],
    ['LE"quoi"', le(' quoi')],
    ['BE"Nick', be('Nick')],
    ['BE"Garian', be('Garian')],
  ];
  for (const lab of labels) {
    let b;
    try { b = f.readFile(lab); } catch (e) { continue; }
    for (const [nm, pat] of patterns) {
      const hits = find(b, pat);
      if (hits.length) console.log('  ' + lab + ' : ' + nm + ' @ ' + hits.join(','));
    }
  }
}
