// atlas_hunt.js - Findet die Position des Font-Atlas/Glyph-Tile-Bereichs
// durch:  ALLE 32-byte Tiles der EU-Disc in eine globale Hash-Map laden und
// dann die FR-Files nach Tiles durchsuchen, die in EU NICHT existieren.
// FR's eigene neue Glyphen (a, e, u ... Umlaut-artige Glyphen) produzieren genau
// solche Tile-Blocae die EU nie hat. Diese Positionen zeigen uns den Font-Atlas.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const frFsm = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));

// 1) EU-Tile-Hash-Map: alle 32-byte Tiles aller EU-PROGRAM-Dateien in Map: hash -> [file@tile]
const euTileHash = new Map();
const euFiles = (sectorDiff.map ? Object.keys(sectorDiff.map) : []).filter(k => k.startsWith('D_SAVIOR') || k === '0BOOT.BIN');
console.log('EU tile scan of', euFiles.length, 'files ...');
for (const label of euFiles) {
  let buf;
  try { buf = euFsm.readFile(label); } catch (e) { continue; }
  const n = Math.floor(buf.length / 32);
  for (let t = 0; t < n; t++) {
    const hash = buf.slice(t * 32, t * 32 + 32).toString('hex');
    if (!euTileHash.has(hash)) euTileHash.set(hash, []);
    euTileHash.get(hash).push(label + '?t' + t);
  }
}
console.log('EU Tiles total:', [...euTileHash.values()].length);

// 2) FR-Diffs: find tiles in FR-Diffs whose hash is NOT in EU-Map-Map
const newTiles = [];
const files = Object.entries(sectorDiff.map).filter(([k]) => k.startsWith('D_SAVIOR') || k === '0BOOT.BIN');
for (const [label, lbas] of Object.entries(sectorDiff.map)) {
  if (!(label.startsWith('D_SAVIOR') || label === '0BOOT.BIN')) continue;
  let a, b;
  try { a = euFsm.readFile(label); b = frFsm.readFile(label); } catch (e) { continue; }
  const n = Math.min(a.length, b.length) / 32 | 0;
  for (let t = 0; t < n; t++) {
    const aTile = a.slice(t * 32, t * 32 + 32);
    const bTile = b.slice(t * 32, t * 32 + 32);
    if (aTile.equals(bTile)) continue;
    const frHash = bTile.toString('hex');
    if (!euTileHash.has(frHash)) {
      newTiles.push({ file: label, tile: t, off: t * 32, hash: frHash.slice(0, 32) });
    }
  }
}
console.log('FR-only Tiles (die 32-byte-Block in den EU nie existiert):', newTiles.length);

// 3) Cluster nach Datei und Tile-Position
const clusters = new Map();
for (const t of newTiles) {
  const key = t.file;
  if (!clusters.has(key)) clusters.set(key, []);
  clusters.get(key).push(t);
}
console.log('\n--- Neue FR-Tiles clustering ---');
const summary = [];
for (const [f, list] of clusters.entries()) {
  list.sort((x, y) => x.tile - y.tile);
  // Gruppiere Konsecutive
  const ranges = [];
  let s = list[0].tile, prev = list[0].tile;
  for (const v of list.slice(1)) {
    if (v.tile === prev + 1) { prev = v; continue; }
    ranges.push([s, prev]); s = v.tile; prev = v.tile;
  }
  ranges.push([s, prev]);
  summary.push({ file: f, count: list.length, ranges: ranges.map(([a, b]) => `${a}..${b}`).join(', ') });
  console.log(`  ${f}: ${list.length} FR-only-Tiles; Tiles: ` + ranges.map(([a, b]) => `${a}..${b} (${b - a + 1})`).join('  '));
}
fs.writeFileSync(path.join(ROOT, '_work', 'atlas_hunt.json'), JSON.stringify(summary, null, 2));
// Biggest Top-Cluster (Kandidat fÃ¼r Font-Atlas)
const top = [...summary].sort((x, y) => y.count - x.count).slice(0, 6);
console.log('\nTop-Kandidaten fÃ¼r FR-Font-Atlas-Region:');
for (const t of top) console.log(`  ${t.file} → ${t.count} neue Tiles: ${t.ranges}`);
