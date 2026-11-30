// autocorr.js - Periode der Daten in PROGRAM-Dateien messen:
// Peak der Autokorrelation (identische Bytes an Distanz d) → Tiles / Tile-Byteperiod.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const euFsm = makeFsm(euBin);

const files = process.argv.slice(2).length ? process.argv.slice(2) : ['D_SAVIOR/PROGRAM.056', 'D_SAVIOR/PROGRAM.011', 'D_SAVIOR/PROGRAM.050', 'D_SAVIOR/PROGRAM.052'];
for (const label of files) {
  const buf = euFsm.readFile(label);
  const scan = buf.slice(Math.floor(buf.length / 4), Math.floor(buf.length / 4) + 131072); // 128K Mitte
  const N = scan.length;
  // Autokorrelation über verschiedene Lags
  const scores = new Float32Array(600);
  for (let d = 1; d < 600; d++) {
    let hit = 0;
    for (let i = d; i < N; i++) if (scan[i] === scan[i - d]) hit++;
    scores[d] = hit / (N - d);
  }
  // Top Peaks
  const top = [];
  for (let d = 4; d < 600; d++) {
    if (scores[d] > scores[d - 1] && scores[d] > scores[d + 1]) top.push({ d, s: scores[d] });
  }
  top.sort((x, y) => y.s - x.s);
  console.log(`\n== ${label} — Top Autokorrelations-Peaks ==`);
  for (const t of top.slice(0, 12)) {
    console.log(`  lag=${t.d} (match=${(t.s * 100).toFixed(2)}%)`);
  }
}
