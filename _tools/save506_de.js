// save506_de.js — Phase-4: Deutsche Save-/BIOS-Texttabelle in PROGRAM.506 (Wide-ASCII, 16-Bit BE16)
// Struktur bewiesen: [BE16 bodybytes][BE16 ZEICHEN…][BE16 0000] … bis @152638 boundary (EU-Länge)
// FR bewies: engine liest sequenziell; rest mit Zero-Pad bis EU-Summenlänge = sicher.
// Keep-Records werden EXAKT uebernommen (Control-Codes/Glyph-Codes 0x7f-0x83 etc.).
// CLI: --out "_dist\test-B"
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');

const argv = process.argv.slice(2);
const outIdx = argv.indexOf('--out');
const OUT_DIR = outIdx >= 0 ? argv[outIdx + 1] : path.join(ROOT, '_dist');
// --base <track.bin>: baue auf einem bestehenden Track auf (z. B. Phase-3-Slot-Build), sonst kopiere EU-Disc
const baseIdx = argv.indexOf('--base');
const BASE_TRACK = baseIdx >= 0 ? argv[baseIdx + 1] : null;
const SRC_DISC = baseIdx >= 0 ? BASE_TRACK : path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin');
const SRC_AUDIO = path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 2).bin');
const SRC_CUE = path.join(ROOT, 'Original_CD', 'Dark Savior (Europe).cue');

const TABLE_START = 150788; // erster len-Wert in 506 ( bewiesen @150788: 0x0052 = "Start game with data …" )
const TABLE_END = 152638;   // EU-Parser-Ende nach #59 "END" (+ Terminator)

const eu = makeFsm(fs.readFileSync(SRC_DISC));
const A = eu.readFile('D_SAVIOR/PROGRAM.506');

// --- EU-Tabelle parsen ---
const recs = [];
{
  let o = TABLE_START;
  while (o + 2 < A.length && o < TABLE_END) {
    const len = (A[o] << 8) | A[o + 1];
    if (len === 0 || len > 240) throw new Error('unvera所能 Record-Len ' + len + ' @' + o);
    const en = o + 2 + len;
    chars = [];
    for (let k = o + 2; k < en; k += 2) chars.push((A[k] << 8) | A[k + 1]);
    const t = (A[en] << 8) | A[en + 1];
    if (t !== 0) throw new Error('kein 0000 @' + en);
    const txt = chars.map(v => v >= 0x20 && v < 0x7f ? String.fromCharCode(v) : '[' + v.toString(16) + ']').join('');
    recs.push({ at: o, len, chars });
    o = en + 2;
  }
  if (o !== TABLE_END) throw new Error('EU-Tabelle endet @' + o + ', erwartet ' + TABLE_END);
}
console.log('EU-Records geparst:', recs.length);

// --- Deutsche Übersetzungen ---
// specials: 'keep' = EU-Bytes scein; numerische Indizes inhibieren RUHA codes.
const TEXTS = [
  /*#0*/  'Spielstand von Sega Saturn starten',
  /*#1*/  'Spielstand von Cartridge starten',
  /*#2*/  'Zum BIOS wechseln',
  /*#3*/  'Neue Datei auf Sega Saturn anlegen',
  /*#4*/  'Neue Datei auf Cartridge anlegen',
  /*#5*/  'Start',
  /*#6*/  'Loeschen',
  /*#7*/  'keep',                       // DATA"+Ziffer-Code
  /*#8*/  'keep',
  /*#9*/  'keep',
  /*#10*/ 'NEUE DATEN',
  /*#11*/ 'KP',
  /*#12*/ 'Pkt',
  /*#13*/ 'Zeit',
  /*#14*/ 'keep',                       // '_' Position yer
  /*#15*/ 'keep',                       // ':'
  /*#16*/ 'Ja',
  /*#17*/ 'Nein',
  /*#18*/ 'Nicht verbunden',
  /*#19*/ 'Uninitialisiert',
  /*#20*/ 'Kein Speichern',
  /*#21*/ 'Daten defekt',
  /*#22*/ 'Fuer Spielstand sind $# Einheiten',
  /*#23*/ 'im Speicher8',               // 8 = NZ-Code (EU/FR bewieken)
  /*#24*/ 'Um zu speichern6',
  /*#25*/ 'entweder Kartuschendaten6 oder',
  /*#26*/ 'entweder Sega Saturn Daten6 oder',
  /*#27*/ 'den Speichermanager aufrufen',
  /*#28*/ 'Platz schaffen8',
  /*#29*/ 'Spiel startet so6',
  /*#30*/ 'Spielstand ungespeichert8',
  /*#31*/ 'Diese Daten wirklich loeschen?',
  /*#32*/ 'keep',                       // Parallel [7f] Roman numeral
  /*#33*/ 'keep',
  /*#34*/ 'keep',
  /*#35*/ 'keep',
  /*#36*/ 'keep',
  /*#37*/ 'keep',                       // Parallel ?
  /*#38*/ 'Start',
  /*#39*/ 'Seabandits',                 // Eigennagen
  /*#40*/ 'J8Hafen',                    // Port
  /*#41*/ 'J8J8Ort',                    // City
  /*#42*/ 'D8Tal',                      // Valley
  /*#43*/ 'JLO Base',                   // keep 'Base'
  /*#44*/ 'D8Burg',                     // Castle
  /*#45*/ 'Kanal',                      // Sewer
  /*#46*/ 'Mine',                       // keep
  /*#47*/ 'Lavias Ruine',               // Lavian Ruins
  /*#48*/ 'C8Park',                     // keep
  /*#49*/ 'MZ',                         // keep
  /*#50*/ 'U8G8Ort',
  /*#51*/ 'S8Fluss',                    // River
  /*#52*/ 'R8Feld',                     // Field
  /*#53*/ 'G8Burg',
  /*#54*/ 'S8Burg',
  /*#55*/ 'C8Burg',
  /*#56*/ 'K8Villa',                    // Mansion
  /*#57*/ 'Start',
  /*#58*/ 'keep',                       // Satzzeichen-Symbolrechi (Codes 21..2a)
  /*#59*/ 'ENDE',
];
if (TEXTS.length !== recs.length) throw new Error('TEXTS ' + TEXTS.length + ' != recs ' + recs.length);

// --- Neue Tabelle bauen ---
const body = Buffer.alloc(TABLE_END - TABLE_START, 0);
let w = 0;
const report = [];
for (let i = 0; i < recs.length; i++) {
  const r = recs[i], t = TEXTS[i];
  let record;
  if (t === 'keep') {
    record = A.slice(r.at, r.at + 2 + r.len + 2);   // ink. 0000-Terminator (2 B)
    report.push('  #' + i + ' keep (' + record.length + 'B)');
  } else {
    const bodyBytes = Buffer.alloc(t.length * 2);
    for (let k = 0; k < t.length; k++) bodyBytes[k * 2] = 0x00, bodyBytes[k * 2 + 1] = t.charCodeAt(k) & 0xff;
    record = Buffer.concat([Buffer.from([(t.length * 2) >> 8, (t.length * 2) & 0xff]), bodyBytes, Buffer.from([0, 0])]);
    report.push('  #' + i + ' DE "' + t + '" (' + record.length + 'B, alt ' + (r.len + 4) + 'B)');
  }
  if (w + record.length > TABLE_END - TABLE_START) throw new Error('DE-Tabelle laenger als EU-Budget @ #' + i);
  record.copy(body, w); w += record.length;
}
report.push('  benutzt ' + w + '/' + (TABLE_END - TABLE_START) + ' B, gepaddet ' + (TABLE_END - TABLE_START - w) + ' B');
console.log(report.join('\n'));

// --- volle Datei 506 zusammenbauen ---
const B = Buffer.from(A);
body.copy(B, TABLE_START);

// === Anwendung auf volle Disc ===
const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const extByName = Object.fromEntries(isoFiles.map(f => [f.file, f.extent]));
const ext = extByName['D_SAVIOR/PROGRAM.506'];
if (ext === undefined) throw new Error('extent fur PROGRAM.506 fehlt');
const discOff = (extent, fileOff) => (extent + Math.floor(fileOff / 2048)) * 2352 + 16 + (fileOff % 2048);

const orig = fs.readFileSync(SRC_DISC);
const out = Buffer.from(orig);
for (let off = 0; off < B.length; off++) {
  const d = discOff(ext, off);
  if (out[d] !== B[off]) out[d] = B[off];
}

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'de_track1.bin'), out);
if (!fs.existsSync(path.join(OUT_DIR, 'de_track2.bin')) || fs.statSync(path.join(OUT_DIR, 'de_track2.bin')).size !== fs.statSync(SRC_AUDIO).size)
  fs.copyFileSync(SRC_AUDIO, path.join(OUT_DIR, 'de_track2.bin'));
const cue = fs.readFileSync(SRC_CUE, 'utf8')
  .replace('Dark Savior (Europe) (Track 1).bin', 'de_track1.bin')
  .replace('Dark Savior (Europe) (Track 2).bin', 'de_track2.bin');
fs.writeFileSync(path.join(OUT_DIR, 'dark_savior_deutsch.cue'), cue);
const crypto = require('crypto');
console.log('SHA256:', crypto.createHash('sha256').update(out).digest('hex'));
console.log('Ausgabe: ' + OUT_DIR + (BASE_TRACK ? ' (Basis: ' + BASE_TRACK + ')' : ' (Basis: EU-Disc)'));
