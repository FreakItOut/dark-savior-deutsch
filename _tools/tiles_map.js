// tiles_map.js - Findet unter Disk-Tiles wiederkehrende identische Muster (Glyph-Kandidaten)
// und zeigt, ueber welche Dateien sie verteilt sind (Font-Atlas-Nachweis).
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);

// Dateien mit FR-Diff (veraendert durch FR)
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const candidates = Object.entries(sectorDiff.map)
  .filter(([k]) => k.startsWith('D_SAVIOR') || k === '0BOOT.BIN')
  .map(([k, v]) => [k, v.length]).sort((a, b) => b[1] - a[1]).slice(0, 30)
  .map(([k]) => k);

// Byte-Muster-Map: hex -> Set von "file@tileIdx"
const sigMap = new Map();
for (const label of candidates) {
  let a;
  try { a = euFsm.readFile(label); } catch (e) { continue; }
  const nT = Math.floor(a.length / 32);
  for (let t = 0; t < nT; t += 8) {
    const off = t * 32;
    const d = a.slice(off, off + 32);
    const sig = d.toString('hex');
    if (!sigMap.has(sig)) sigMap.set(sig, []);
    sigMap.get(sig).push(label + '@t' + t);
  }
}
const copies = [...sigMap.entries()].filter(([s, list]) => new Set(list.map(l => l.split('@')[0])).size >= 4);
console.log('Tile-Muster mit >= 4 Dateien:', copies.length);
copies.slice(0, 30).forEach(([s, list]) => {
  const files = new Set(list.map(l => l.split('@')[0]));
  console.log('  sig=' + s.slice(0, 24) + '... in ' + files.size + ' Dateien, ' + list.length + ' Pos. z.B. ' + list.slice(0, 3).join(' '));
});
fs.writeFileSync(path.join(ROOT, '_work', 'tile_copies.json'), JSON.stringify(copies.map(([s, list]) => ({ sig: s, list })), null, 2));
console.log('Gespeichert: _work/tile_copies.json');
