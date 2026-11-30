// hunt15598.js — Lokalisiert die FR↔JP-DiffBEREICHE in PROGRAM.011 (die 15598-B-Konstante)
// und rendert die Regionen als 8x16-Vertikalpaar-Tiles (ASCII-Art), EU vs FR против JP-Basis.
// FR==JP überall sonst → jede FR↔JP-Differenz = FR-Einbau!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))).readFile('D_SAVIOR/PROGRAM.011');
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin'))).readFile('D_SAVIOR/PROGRAM.011');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('D_SAVIOR/PROGRAM.011');

// 1) Kontinuierliche FR↔JP-Diffruns sammeln (Mindestlänge 64 B)
const n = Math.min(fr.length, jp.length);
const runs = [];
let i = 0;
while (i < n) {
  if (fr[i] !== jp[i]) {
    let s = i; while (i < n && fr[i] !== jp[i]) i++;
    if (i - s >= 64) runs.push({ s, e: i, len: i - s });
  } else i++;
}
console.log('FR↔JP-Diffruns >=64B:', runs.length, ' Gesamt-Diffbytes:', runs.reduce((a, r) => a + r.len, 0));
for (const r of runs.slice(0, 20)) console.log(`  @${r.s}..${r.e} (${r.len} B)`);

// 2) Rendere die 3 größten Runs als Tile-Art (Vertikalpaare 8x16)
runs.sort((a, b) => b.len - a.len);
function art(buf, off, tilesAcross) {
  const lines = [];
  for (let y = 0; y < 16; y++) lines.push('');
  for (let t = 0; t < tilesAcross; t++) {
    const px = [];
    for (let q = 0; q < 2; q++) {
      for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
        const b = buf[off + q * 32 + y * 4 + x];
        px[(q * 8 + y) * 8 + x * 2] = (b >> 4) & 15;
        px[(q * 8 + y) * 8 + x * 2 + 1] = b & 15;
      }
    }
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 8; x++) lines[y] += (px[y * 8 + x] === 0 ? '.' : (px[y * 8 + x] <= 3 ? '#' : '@'));
      lines[y] += ' ';
    }
  }
  return lines.join('\n');
}
for (const r of runs.slice(0, 3)) {
  console.log(`\n===== Run @${r.s} (${r.len} B) =====`);
  console.log('--- FR ---');
  console.log(art(fr, r.s & ~31, 6));
  console.log('--- EU (zum Vergleich) ---');
  console.log(art(eu, r.s & ~31, 6));
}
