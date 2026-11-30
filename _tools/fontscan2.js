// fontscan2.js — Font-Bank-Finder v2: Letter-Likeness-Runs über ALLE Kandidaten-Files
// Kriterien je 32-B-Tile (8x8 4bpp):
//   - Zeile 0 und/oder Zeile 7 = fast bg (>=6 von 8 Nibbles = 0)
//   - Ink-Nibbles (1..9) = 6..44
//   - keine 4-Byte-Gruppe mit 8 gleichen Nibbles (keine Solid-Fills)
// Finde RUNS von >=24 aufeinanderfolgenden letter-like Tiles (stride 32 B)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const FILES = ['D_SAVIOR/PROGRAM.512', 'D_SAVIOR/PROGRAM.491', 'D_SAVIOR/PROGRAM.492', 'D_SAVIOR/PROGRAM.493',
  'D_SAVIOR/PROGRAM.494', 'D_SAVIOR/PROGRAM.506', 'D_SAVIOR/PROGRAM.495', 'D_SAVIOR/PROGRAM.496',
  'D_SAVIOR/PROGRAM.505', '0BOOT.BIN', 'D_SAVIOR/PROGRAM.381', 'D_SAVIOR/PROGRAM.497', 'D_SAVIOR/PROGRAM.498',
  'D_SAVIOR/PROGRAM.499', 'D_SAVIOR/PROGRAM.500', 'D_SAVIOR/PROGRAM.501', 'D_SAVIOR/PROGRAM.503', 'D_SAVIOR/PROGRAM.504'];

function tileLike(b, off) {
  // Nibbles extrahieren
  const px = [];
  for (let k = 0; k < 32; k++) { const v = b[off + k]; px.push(v >> 4, v & 15); }
  if (px.length !== 64) return false;
  const row = y => px.slice(y * 8, y * 8 + 8);
  // Zeile 0 oder 7 fast leer
  const bg = v => v === 0;
  const r0 = row(0), r7 = row(7);
  const edge = r0.filter(bg).length >= 6 || r7.filter(bg).length >= 6;
  if (!edge) return false;
  // Ink 6..44 (Nibbles 1..9)
  let ink = 0;
  for (const v of px) if (v >= 1 && v <= 9) ink++;
  if (ink < 6 || ink > 44) return false;
  // keine Solid-Fills: keine 4 aufeinanderfolgenden Bytes mit identischen Nibble-Paaren != 0
  for (let k = 0; k + 3 < 32; k++) {
    const a = b[off + k];
    if (a !== 0 && a === b[off + k + 1] && a === b[off + k + 2] && a === b[off + k + 3]) return false;
  }
  return true;
}

for (const FILE of FILES) {
  let b;
  try { b = eu.readFile(FILE); } catch (e) { continue; }
  const n = Math.floor(b.length / 32);
  const flags = new Array(n).fill(false);
  for (let t = 0; t < n; t++) flags[t] = tileLike(b, t * 32);
  // Runs >= 24
  const runs = [];
  let st = -1;
  for (let t = 0; t <= n; t++) {
    const f = t < n ? flags[t] : false;
    if (f && st < 0) st = t;
    else if (!f && st >= 0) { if (t - st >= 24) runs.push([st, t - st]); st = -1; }
  }
  if (runs.length) {
    console.log(FILE + ' len=' + b.length + ' letter-runs:');
    for (const [s, l] of runs.slice(0, 8)) console.log('   tileRun @byte ' + (s * 32) + ' .. +' + (l * 32) + ' B (' + l + ' Tiles)');
  }
}
console.log('fertig');
