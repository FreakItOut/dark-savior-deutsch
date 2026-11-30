// hunt_wide2.js — "quoi"/"What did"/"dream" als LE16/BE16 in ALLEN Disc-Dateien suchen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discs = [
  ['EU', path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')],
  ['FR', path.join(ROOT, '_work', 'fr_track1.bin')],
];

function find(b, pat) {
  const R = [];
  outer: for (let i = 0; i + pat.length <= b.length; i++) {
    for (let k = 0; k < pat.length; k++) if (b[i + k] !== pat[k]) continue outer;
    R.push(i);
    if (R.length > 12) break;
  }
  return R;
}
function w16(str, le) { return [...str].map(c => le ? [c.charCodeAt(0), 0x00] : [0x00, c.charCodeAt(0)]).flat(); }

for (const [tag, p] of discs) {
  const f = makeFsm(fs.readFileSync(p));
  console.log('=== ' + tag + ' ===');
  // alle Root- + D_SAVIOR-Einträge
  const root = f.readDir(20);
  let all = [];
  for (const e of root) {
    if (e.dir) { try { for (const s of f.readDir(e.extent)) all.push(e.name + '/' + s.name + ' (' + s.size + ')'); } catch (er) { all.push(e.name + ' (dir)'); } }
    else all.push(e.name + ' (' + e.size + ')');
  }
  console.log(all.length + ' Einträge:');
  console.log(all.join('\n'));
  // Suchmuster (LE16 bevorzugt, weil 381 '0075'-BE16 war... teste beide)
  const pats = [
    ['LE"t did ', w16(' t did', true)],
    ['BE"t did ', w16(' t did', false)],
    ['LE"uoi"', w16('uoi', true)],
    ['LE"dream', w16('dream', true)],
    ['BE"dream', w16('dream', false)],
  ];
  for (const full of all.filter(x => !x.includes('(dir)'))) {
    const name = full.split(' ')[0];
    if (/;/.test(name)) continue;
    let b;
    try { b = f.readFile(name); } catch (e) { continue; }
    if (b.length > 8e6) continue;
    for (const [nm, pat] of pats) {
      const hits = find(b, pat);
      if (hits.length) console.log('  HIT ' + name + ' : ' + nm + ' @ ' + hits.join(','));
    }
  }
}
