// build_buch_de.js - Baut die deutsche Buch-Stringtabelle in PROGRAM.004 ein.
//
// Quelle:  _work/PROGRAM004.bin (EU, unveraendert) oder --base=<datei>
// Texte:   _work/buch_de_items.json   (Item-Namen + Beschreibungen, Index = Record)
//          _work/buch_de_compact.json (Kuerzungen unsichtbarer Debug-Texte, schafft Platz)
// Ziel:    _work/buch_PROGRAM004.bin
//
// Format:  Tabelle RAM 0x2B66B4 (Datei 0x246B4), Records [u8 byteLen][10-Bit-Codes MSB]
//          harte Grenze: RAM 0x2B75DC (dort beginnt der feste 16-Bit-Textblock "Yes/No"),
//          also max. 0xF28 = 3880 B; EU belegt 3860 B.
//
// Aufruf: node _tools/build_buch_de.js [--base=datei] [--out=datei]
'use strict';
const fs = require('fs');
const path = require('path');

const BASE = 0x292000;
const TAB_RAM = 0x2B66B4;
const TAB_START = TAB_RAM - BASE;
const TAB_EU_END = 0x2B75C8 - BASE;     // EU: 0x00-Terminator; 3860 B Tabellenplatz
const TAB_HARD_END = 0x2B75DC - BASE;   // ab hier fester 16-Bit-Block ("Yes"/"No"/": ")
const TAB_MAX = TAB_EU_END - TAB_START; // = 3860 B, mehr geht nicht ohne "Yes/No" zu zerstoeren
const BITS = 10;
const FONT_W = 0x2A7BDC - BASE;

const arg = n => (process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=')[1];
const baseFile = arg('base') || '_work/PROGRAM004.bin';
const outFile = arg('out') || '_work/buch_PROGRAM004.bin';
const trackPath = arg('track');       // optional: direkt in einen MODE1/2352-Track schreiben

// Track-Modus: PROGRAM.004 aus dem Track lesen, spaeter zurueckschreiben
let trackCtx = null;
function readTrackModule(tp) {
  const { makeFsm, PAY, DATAOFF } = require('./iso_fs.js');
  const track = fs.readFileSync(tp);
  const fsm = makeFsm(track);
  const f = fsm.lookup('D_SAVIOR/PROGRAM.004');
  if (!f) throw new Error('D_SAVIOR/PROGRAM.004 nicht im Track gefunden');
  const mod = Buffer.alloc(f.size);
  for (let i = 0; i < f.size; i++) {
    const lba = f.extent + Math.floor(i / 2048);
    mod[i] = track[lba * PAY + DATAOFF + (i % 2048)];
  }
  return { track, extent: f.extent, size: f.size, mod };
}
function writeTrackModule(ctx, mod) {
  const { PAY, DATAOFF } = require('./iso_fs.js');
  if (mod.length !== ctx.size) throw new Error('Modulgroesse weicht ab');
  for (let i = 0; i < ctx.size; i++) {
    const lba = ctx.extent + Math.floor(i / 2048);
    ctx.track[lba * PAY + DATAOFF + (i % 2048)] = mod[i];
  }
  fs.writeFileSync(trackPath, ctx.track);
}

// ---- Codec (identisch zu _tools/r705a.js) ----
function charOfCode(code) {
  const i = code - 0x21;
  if (i < 0 || i > 0x5D) return null;
  if (i < 10) return String.fromCharCode(0x30 + i);
  if (i < 25) return String.fromCharCode(0x21 + (i - 10));
  if (i < 32) return String.fromCharCode(0x3A + (i - 25));
  return String.fromCharCode(0x21 + i);
}
const CODE_OF = new Map();
for (let c = 0x21; c <= 0x7E; c++) CODE_OF.set(charOfCode(c), c);
const UMLAUT = { '\u00e4': 0x5B, '\u00f6': 0x5C, '\u00fc': 0x5D, '\u00df': 0x5E,
                 '\u00c4': 0x5F, '\u00d6': 0x60, '\u00dc': 0x7B };
for (const [ch, c] of Object.entries(UMLAUT)) CODE_OF.set(ch, c);
CODE_OF.set(' ', 0x20);

function codeOfChar(ch) {
  const c = CODE_OF.get(ch);
  if (c === undefined) throw new Error('Zeichen nicht im Buchfont: ' + JSON.stringify(ch));
  return c;
}
function codesOfText(text) {
  const out = [];
  for (const ch of text) {
    if (ch === '\u2400') { out.push(0x00); continue; }
    if (ch === '\u240F') { out.push(0x0F); continue; }
    out.push(codeOfChar(ch));
  }
  return out;
}
function encodeRecord(codes) {
  const len = Math.ceil((codes.length * BITS) / 8);
  const out = Buffer.alloc(1 + len);
  out[0] = len;
  let bit = 8;
  for (const c of codes) {
    for (let b = BITS - 1; b >= 0; b--) {
      if ((c >> b) & 1) out[bit >> 3] |= 0x80 >> (bit & 7);
      bit++;
    }
  }
  return out;
}
function decodeRecord(buf, pos) {
  const len = buf[pos], n = Math.floor((len * 8) / BITS);
  const codes = [];
  let bit = (pos + 1) * 8;
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let b = 0; b < BITS; b++) { v = (v << 1) | ((buf[bit >> 3] >> (7 - (bit & 7))) & 1); bit++; }
    codes.push(v);
  }
  return { len, codes };
}
function textOfCodes(codes) {
  const um = new Map(Object.entries(UMLAUT).map(([ch, c]) => [c, ch]));
  return codes.map(c => c === 0 ? '\u2400' : c === 0x0F ? '\u240F' : c === 0x20 ? ' '
    : um.has(c) ? um.get(c) : (charOfCode(c) ?? '?')).join('');
}
function pxWidth(buf, text, spacing = 2) {
  let s = 0;
  for (const ch of text) {
    if (ch === ' ') { s += 8; continue; }
    const c = CODE_OF.get(ch);
    s += (c === undefined ? 8 : buf[FONT_W + c - 0x21]) + spacing;
  }
  return s;
}

// ---- Umlaut-Glyphen sicherstellen (Mechanismus aus _tools/font_umlauts.js) ----
let buf;
if (trackPath) {
  trackCtx = readTrackModule(trackPath);
  buf = Buffer.from(trackCtx.mod);
  console.log(`Track-Modus: ${trackPath}  (PROGRAM.004 @ LBA ${trackCtx.extent}, ${trackCtx.size} B)`);
} else {
  buf = Buffer.from(fs.readFileSync(baseFile));
}
const recs = [];
let pos = TAB_START;
while (pos < TAB_EU_END && buf[pos] !== 0) {
  const r = decodeRecord(buf, pos);
  recs.push({ index: recs.length, len: r.len, codes: r.codes, text: textOfCodes(r.codes) });
  pos += 1 + r.len;
}
const euEnd = pos;

// ---- Texte laden ----
const tr = {};
for (const f of ['_work/buch_de_items.json', '_work/buch_de_compact.json']) {
  if (!fs.existsSync(f)) { console.log(`(uebersprungen: ${f})`); continue; }
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  Object.assign(tr, j.translations || j);
  console.log(`geladen: ${f}  (${Object.keys(j.translations || j).length} Records)`);
}

// ---- Bauen ----
const chunks = [];
let total = 0, changed = 0;
const warn = [];
for (let i = 0; i < recs.length; i++) {
  const rec = recs[i];
  const use = Object.prototype.hasOwnProperty.call(tr, String(i)) ? tr[String(i)] : rec.text;
  if (use !== rec.text) changed++;
  const enc = encodeRecord(codesOfText(use));
  // Sicherheitsnetz: eine Verkuerzung darf nie 0 Byte werden (Record-Ende!)
  if (enc.length < 2) throw new Error(`Record #${i} wuerde leer`);
  chunks.push(enc);
  total += enc.length;
  for (const line of use.split('\u2400').join('\n').split('\u240F').join('\n').split('\n')) {
    const w = pxWidth(buf, line);
    if (w > 150) warn.push(`#${i}: ${w} px  "${line}"`);
  }
  if (use.split('\u2400').length > 6) warn.push(`#${i}: mehr als 6 harte Zeilen`);
}
console.log(`\nRecords: ${recs.length}   geaendert: ${changed}`);
console.log(`EU-Tabelle: ${euEnd - TAB_START} B   neu: ${total} B   Limit: ${TAB_MAX} B`);
console.log(`(Tabellenplatz endet bei RAM 0x${(TAB_EU_END + BASE).toString(16)}; ab 0x${(TAB_HARD_END + BASE).toString(16)} liegt der feste 16-Bit-Block "Yes/No")`);
if (total > TAB_MAX) {
  console.error(`\nFEHLER: passt nicht: ${total - TAB_MAX} B zu viel (${total} / ${TAB_MAX} B).`);
  process.exit(1);
}
if (warn.length) { console.log('Layout-Warnungen:'); for (const w of warn) console.log('  ' + w); }

// ---- Einsetzen ----
const blob = Buffer.alloc(TAB_MAX, 0);
let p = 0;
for (const c of chunks) { c.copy(blob, p); p += c.length; }
blob.copy(buf, TAB_START);

// Umlaute in die 8x12-/8x15-Schrift (idempotent; Codes 5B/5C/5D/5E/5F/60/7B)
let usedUmlaut = false;
for (const r of recs) {
  const use = Object.prototype.hasOwnProperty.call(tr, String(r.index)) ? tr[String(r.index)] : r.text;
  if (/[\u00e4\u00f6\u00fc\u00df\u00c4\u00d6\u00dc]/.test(use)) usedUmlaut = true;
}
if (usedUmlaut) {
  try {
    const { patchFonts } = require('./font_umlauts.js');
    patchFonts(buf);
    console.log('Umlaut-Glyphen ueber _tools/font_umlauts.js gesetzt (idempotent)');
  } catch (e) {
    console.log('WARNUNG: font_umlauts.js nicht angewendet: ' + e.message);
  }
}
const baseBuf = trackCtx ? Buffer.from(trackCtx.mod) : Buffer.from(fs.readFileSync(baseFile));
fs.writeFileSync(outFile, buf);
if (trackCtx) {
  writeTrackModule(trackCtx, buf);
  console.log(`zurueckgeschrieben in Track: ${trackPath}`);
}

// ---- Kontrolle: neu einlesen ----
const chk = Buffer.from(fs.readFileSync(outFile));
let cpos = TAB_START, ok = 0;
for (let i = 0; i < recs.length; i++) {
  const expect = Object.prototype.hasOwnProperty.call(tr, String(i)) ? tr[String(i)] : recs[i].text;
  const r = decodeRecord(chk, cpos);
  if (textOfCodes(r.codes) === expect) ok++;
  cpos += 1 + r.len;
}
console.log(`Kontrolle: ${ok}/${recs.length} Records korrekt neu dekodiert`);
console.log(`Reserve bis RAM 0x${(TAB_EU_END + BASE).toString(16)} (Yes/No-Block bleibt unangetastet): ${TAB_MAX - total} B`);
console.log(`geschrieben: ${outFile}  (${chk.length} B, Diff gegen Basis: ${countDiff(chk, baseBuf)} B)`);

function countDiff(a, b) {
  if (a.length !== b.length) throw new Error('Groesse geaendert!');
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
  return n;
}
