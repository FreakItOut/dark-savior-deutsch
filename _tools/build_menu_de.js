// build_menu_de.js — uebersetzt die Menue-/Speicherbildschirm-Texte in PROGRAM.506
// Format: [u16 BE Laenge][16-Bit-BE-Zeichen][u16 0x0000] ... [u16 0xFFFF]
// Steuerzeichen werden in den Uebersetzungen als {xx} geschrieben.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');

const ROOT = path.resolve(__dirname, '..');
const TABLE = 0x24d04;
const END = 0x2543e;      // 0xFFFF-Marke
const LIMIT = 0x2545c;    // danach beginnen andere Daten

const TR = {
  'Start game with data saved in Sega Saturn': 'Spiel mit Daten von Sega Saturn starten',
  'Start game with data saved in the cartridge': 'Spiel mit Daten aus der Cartridge starten',
  'Switch to BIOS screen': 'Zum BIOS-Bildschirm',
  'A new file will be created in Sega Saturn': 'Neue Datei wird auf Sega Saturn erstellt',
  'A new file will be created in the cartridge': 'Neue Datei wird auf der Cartridge erstellt',
  'Begin': 'Start',
  'Erase': 'Entf{38}',
  'DATA"': 'DATEN"',
  'DATA#': 'DATEN#',
  'DATA$': 'DATEN$',
  'NEW DATA': 'NEUE DATEN',
  'HP': 'HP',
  'PTS': 'PKT',
  'TIME': 'ZEIT',
  '_': '_',
  ':': ':',
  'Yes': 'Ja',
  'No': 'Nein',
  'Not connected': 'Nicht verbunden',
  'Not initialized': 'Nicht formatiert',
  'Cannot save data': 'Kein Speichern',
  'Data is corrupt': 'Daten defekt',
  'To save game data requires $# units of': 'Spielstand speichern braucht $# Einheiten',
  'memory space8': 'Speicherplatz8',
  'To save the game6': 'Zum Speichern6',
  'either start with the cartridge data6 or': 'starte mit den Cartridge-Daten6 oder',
  'either start with Sega Saturn data6 or': 'starte mit den Sega-Saturn-Daten6 oder',
  'use the Memory Manager screen to': 'nutze den Memory-Manager, um',
  'free up memory space8': 'Speicher freizugeben8',
  'Starting the game as is6': 'Spiel wird so gestartet6',
  'game data will not be saved8': 'Spieldaten werden nicht gesichert8',
  'Are you sure you want to erase this data ?': 'Wollen Sie diese Daten wirklich entfernen ?',
  'Parallel {7f}': 'Parallel {7f}',
  'Parallel {80}': 'Parallel {80}',
  'Parallel {81}': 'Parallel {81}',
  'Parallel {82}': 'Parallel {82}',
  'Parallel {83}': 'Parallel {83}',
  'Parallel ?': 'Parallel ?',
  'Start': 'Start',
  'Seabandits': 'Seabandits',
  'J8Port': 'J8Hafen',
  'J8J8City': 'J8J8Stadt',
  'D8Valley': 'D8Tal',
  'JLO Base': 'JLO-Basis',
  'D8Castle': 'D8Burg',
  'Sewer': 'Kanal',
  'Mine': 'Mine',
  'Lavian Ruins': 'Lavian-Ruinen',
  'C8Park': 'C8Park',
  'MZ': 'MZ',
  'U8G8City': 'U8G8Stadt',
  'S8River': 'S8Fluss',
  'R8Field': 'R8Feld',
  'G8Castle': 'G8Burg',
  'S8Castle': 'S8Burg',
  'C8Castle': 'C8Burg',
  'K8Mansion': 'K8Villa',
  '!"#$%&\'()*': '!"#$%&\'()*',
  'END': 'ENDE',
};

const disc = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'de_track1.bin')));
const d = Buffer.from(disc.readFile('D_SAVIOR/PROGRAM.506'));

function keyOf(c) { return (c >= 0x20 && c < 0x7f) ? String.fromCharCode(c) : '{' + c.toString(16).padStart(2, '0') + '}'; }
function parse(buf) {
  const out = [];
  let p = TABLE;
  for (;;) {
    if (buf.readUInt16BE(p) === 0xffff) break;
    const L = buf.readUInt16BE(p);
    if (L < 2 || L > 300 || (L & 1)) throw new Error('L=0x' + L.toString(16) + ' @0x' + p.toString(16));
    let key = '';
    for (let k = 0; k < L; k += 2) {
      const hi = buf[p + 2 + k], c = buf[p + 2 + k + 1];
      if (hi !== 0) throw new Error('hi!=0 @0x' + (p + 2 + k).toString(16));
      key += keyOf(c);
    }
    if (buf.readUInt16BE(p + 2 + L) !== 0) throw new Error('kein Terminator @0x' + p.toString(16));
    out.push(key);
    p += 2 + L + 2;
  }
  return { list: out, end: p };
}
const { list, end } = parse(d);
if (end !== END) throw new Error('Tabellenende 0x' + end.toString(16));
console.log('Eintraege: ' + list.length);

// Uebersetzung, {xx} -> Code
// Umlaute: die 8x12-Menueschrift hat die Glyphen auf den freien Codes
// 5B..60/7B (font_umlauts.js). Also hier auf diese Codes abbilden.
const UMLAUT = { 'ä': 0x5b, 'ö': 0x5c, 'ü': 0x5d, 'ß': 0x5e, 'Ä': 0x5f, 'Ö': 0x60, 'Ü': 0x7b };
const USE_LATIN1 = process.env.MENU_LATIN1 === '1';
function expand(s) {
  const chars = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '{') {
      const m = s.slice(i).match(/^\{([0-9a-f]{2})\}/i);
      if (m) { chars.push(parseInt(m[1], 16)); i += 3; continue; }
    }
    const c = s[i];
    if (USE_LATIN1) { chars.push(s.charCodeAt(i) & 0xFF); continue; }
    chars.push(UMLAUT[c] !== undefined ? UMLAUT[c] : (s.charCodeAt(i) & 0xFF));
  }
  return chars;
}

const deList = [];
let missing = 0, total = 0;
for (const en of list) {
  let de = TR[en];
  if (de === undefined) { console.log('  FEHLT: ' + JSON.stringify(en)); de = en; missing++; }
  deList.push(de);
  total += expand(de).length;
}
// Auf die exakte Tabellengroesse auffuellen (wie der FR-Patch): letzter Eintrag bekommt NUL-Zeichen
const cap = Math.floor((END - TABLE - deList.length * 4) / 2);
if (total < cap) { deList[deList.length - 1] += '\u0000'.repeat(cap - total); total = cap; }
console.log('Zeichen deutsch: ' + total + '  (Platz exakt: ' + cap + ')');
if (missing) throw new Error(missing + ' Uebersetzungen fehlen');
if (TABLE + deList.length * 4 + total * 2 > LIMIT) throw new Error('Tabelle zu lang');

// Schreiben
const tmp = Buffer.alloc(LIMIT - TABLE);
let p = 0;
for (const de of deList) {
  const chars = expand(de);
  tmp.writeUInt16BE(chars.length * 2, p); p += 2;
  for (const c of chars) { tmp[p++] = 0x00; tmp[p++] = c; }
  tmp.writeUInt16BE(0, p); p += 2;
}
tmp.writeUInt16BE(0xffff, END - TABLE);
tmp.fill(0, END - TABLE + 2);
tmp.copy(d, TABLE);

const f = disc.lookup('D_SAVIOR/PROGRAM.506');
const track = Buffer.from(fs.readFileSync(path.join(ROOT, '_work', 'de_track1.bin')));
function writeFileToTrack(lookupRes, buf) {
  for (let i = 0; i < buf.length; i++) {
    const lba = lookupRes.extent + Math.floor(i / 2048);
    track[lba * 2352 + 16 + (i % 2048)] = buf[i];
  }
}
writeFileToTrack(f, d);

// --- Menue-Schrift (0BOOT.BIN): 8x16 1bpp ab 0x28B8, 16 Byte/Glyph, Code 0x21..0x7E
// Das Speichermenue rendert mit DIESER Schrift (nicht mit PROGRAM.004).
// 0x5C ist im Original der Backslash -> wird zu "oe" (Code 0x5C, wie in den Dialogen).
const BOOT_FONT = 0x28b8, BOOT_GLYPH = 16, BOOT_FIRST = 0x21;
const OE_8x16 = Buffer.from('00000000242400384482828282443800', 'hex');
const bf = disc.lookup('0BOOT.BIN');
const boot = Buffer.from(disc.readFile('0BOOT.BIN'));
const gat = BOOT_FONT + (0x5c - BOOT_FIRST) * BOOT_GLYPH;
if (boot.readUInt32BE(gat) !== 0x00404040) throw new Error('0BOOT-Schrift nicht an 0x' + gat.toString(16));
OE_8x16.copy(boot, gat);
writeFileToTrack(bf, boot);
console.log('0BOOT-Menueschrift: 0x5C = oe @0x' + gat.toString(16));

fs.writeFileSync(path.join(ROOT, '_work', 'de_track1.bin'), track);
console.log('PROGRAM.506 + 0BOOT gepatcht, Track neu geschrieben.');

const check = parse(d);
console.log('Kontrolle: ' + check.list.length + ' Eintraege, Ende 0x' + check.end.toString(16));
if (check.end !== END) throw new Error('Neues Tabellenende falsch');
for (const k of check.list.slice(0, 12)) console.log('  ' + JSON.stringify(k));
