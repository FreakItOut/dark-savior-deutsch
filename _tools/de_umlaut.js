// de_umlaut.js v3 — MINIMAL-SICHER: nur die 2 in Runde 1 bewiesenen Positionen (32 B)
// @76288 und @75264 = die ä-Zell-Positionen (Runde-1-getestet: kein Crash, Effekt sichtbar).
// KEINE anderen Schreibungen — die Region @74240+ enthält gemischte Strukturdaten.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const argv = process.argv.slice(2);
const outIdx = argv.indexOf('--out');
const OUT_DIR = outIdx >= 0 ? argv[outIdx + 1] : path.join(ROOT, '_dist');
const baseIdx = argv.indexOf('--base');
const BASE_TRACK = baseIdx >= 0 ? argv[baseIdx + 1] : null;
const SRC_DISC = baseIdx >= 0 ? BASE_TRACK : path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin');

// DE-ä-Glyph aus defont
const defont = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'defont.json'), 'utf8'));
const tilesBin = fs.readFileSync(path.join(ROOT, '_work', 'defont_tiles.bin'));
let tile_ae = null;
defont.glyphs.forEach((g, i) => { if (g.ch === 'ä') tile_ae = tilesBin.slice(i * 32, i * 32 + 32); });
if (!tile_ae) throw new Error('ä-Glyph fehlt in defont');

// Disc + 506
const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const extByName = Object.fromEntries(isoFiles.map(f => [f.file, f.extent]));
const ext = extByName['D_SAVIOR/PROGRAM.506'];
const discOff = (extent, fileOff) => (extent + Math.floor(fileOff / 2048)) * 2352 + 16 + (fileOff % 2048);
const orig = fs.readFileSync(SRC_DISC);
const out = Buffer.from(orig);

for (const off of [76288, 75264]) {
  const d = discOff(ext, off);
  tile_ae.copy(out, d);
  console.log('DE-ä-Tile (32 B) @506:' + off);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'de_track1.bin'), out);
const crypto = require('crypto');
console.log('\nSHA256:', crypto.createHash('sha256').update(out).digest('hex'));
console.log('Ausgabe: ' + OUT_DIR + (BASE_TRACK ? ' (Basis: ' + BASE_TRACK + ')' : ''));
console.log('\nTEST: Save-Screen → "NEUE ÄÖÜß":');
console.log('  ä-Position = lesbares ä → Tile-Daten-Theorie ✓ (die Formel via Feintest)');
console.log('  ä-Position = anderes Muster/Zeichen → Index-Tabellen-Theorie (Bytes = Tile-Indizes)');
console.log('  WICHTIG: ö/ü/ß bleiben Rauschen (ihre Positionen unberührt = bewusst).');
