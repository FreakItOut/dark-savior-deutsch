// calib514.js — Charset-Kalibrier-Disc: die 514-Zeile-2-Glyph-Indices = 0x90..0x9F fortlaufend
// Der User sieht im Intro (Traum-Sequenz) die 16 Font-Slots in Index-Reihenfolge → Charset-Map!
// CLI: --out <dir> --base <track.bin>
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const argv = process.argv.slice(2);
const outIdx = argv.indexOf('--out');
const OUT_DIR = outIdx >= 0 ? argv[outIdx + 1] : path.join(ROOT, '_dist');
const baseIdx = argv.indexOf('--base');
const BASE_TRACK = baseIdx >= 0 ? argv[baseIdx + 1] : null;
const SRC_DISC = baseIdx >= 0 ? BASE_TRACK : path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin');

const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const extByName = Object.fromEntries(isoFiles.map(f => [f.file, f.extent]));
const ext = extByName['D_SAVIOR/PROGRAM.514'];
const discOff = (extent, fileOff) => (extent + Math.floor(fileOff / 2048)) * 2352 + 16 + (fileOff % 2048);
const orig = fs.readFileSync(SRC_DISC);
const out = Buffer.from(orig);

// Die 514-Struktur: @5 = der Head-Ende; die Zeile-2-Records = @109 (16 Records à 4 B)
// Record = [2b][glyph][X-hi][X-lo] — wir überschreiben NUR die glyph-Bytes der Zeile-2
const LINE2 = 109, N = 16;
console.log('Vorher (Zeile-2-Glyph-Bytes):');
let old = [];
for (let k = 0; k < N; k++) {
  const d = discOff(ext, LINE2 + k * 4 + 1);
  old.push(out[d]);
}
console.log('  ' + old.map(v => v.toString(16).padStart(2, '0')).join(' '));
// Sanity: die Record-Marker [2b] müssen stehen!
for (let k = 0; k < N; k++) {
  const d = discOff(ext, LINE2 + k * 4);
  if (out[d] !== 0x2b) throw new Error('Kein 2b-Marker @record ' + k + ' (byte=' + out[d] + ') — Struktur-Check fehlgeschlagen');
}
// Neu: 0x90..0x9F fortlaufend
for (let k = 0; k < N; k++) {
  const d = discOff(ext, LINE2 + k * 4 + 1);
  out[d] = 0x90 + k;
}
console.log('Nachher: ' + Array.from({ length: N }, (_, k) => (0x90 + k).toString(16).padStart(2, '0')).join(' '));

// Zusätzlich: die Zeile-1 (6 Records @5) = 0xA0..0xA5 (6 weitere Kalibrier-Slots!)
const LINE1 = 5, N1 = 6;
let old1 = [];
for (let k = 0; k < N1; k++) {
  const d = discOff(ext, LINE1 + k * 4 + 1);
  old1.push(out[d]);
  if (out[d - 1] !== 0x2b) throw new Error('Kein 2b @Zeile1 record ' + k);
}
console.log('Zeile-1 vorher: ' + old1.map(v => v.toString(16).padStart(2, '0')).join(' '));
for (let k = 0; k < N1; k++) {
  const d = discOff(ext, LINE1 + k * 4 + 1);
  out[d] = 0xA0 + k;
}
console.log('Zeile-1 nachher: ' + Array.from({ length: N1 }, (_, k) => (0xA0 + k).toString(16).padStart(2, '0')).join(' '));

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'de_track1.bin'), out);
const crypto = require('crypto');
console.log('\nSHA256:', crypto.createHash('sha256').update(out).digest('hex'));
console.log('Ausgabe: ' + OUT_DIR + (BASE_TRACK ? ' (Basis: ' + BASE_TRACK + ')' : ''));
console.log('\nTEST: Neues Spiel starten → die Intro-/Traum-Sequenz (p2-Screenshot-Zone!)');
console.log('  Die erste Textzeile zeigt 6 Glyphen (Slots 0xA0-0xA5),');
console.log('  die zweite Zeile 16 Glyphen (Slots 0x90-0x9F) — in Index-Reihenfolge!');
console.log('  Screenshot → die Buchstaben ablesen = die Charset-Map!');
