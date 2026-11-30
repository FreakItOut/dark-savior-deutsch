// r705a.js - Item-Buch-Textcodec (PROGRAM.004)
//   Stringtabelle: RAM 0x2B66B4 = Datei 0x246B4
//   Records: [u8 byteLen][byteLen Bytes] -> floor(byteLen*8/10) Codes, 10 Bit MSB-first
//   Glyphen-Mapping: Codes 0x21..0x7E, Reihenfolge: Ziffern, ASCII 0x21..0x2F, 0x3A..0x40,
//                    dann normal ASCII 0x41..0x7E
//   Item-Typ t (0..0x27):  Name = Record 0x4F+t
//                          Beschreibung = Record 0x76 + byte[0x29FE02 + 3*t]  (Datei 0xDE02)
//
// Aufruf:
//   node _tools/r705a.js list [datei]            -> alle Records + Item-Zuordnung
//   node _tools/r705a.js items [datei]           -> nur Item-Tabelle (Typ, Name, Beschreibung)
//   node _tools/r705a.js roundtrip [datei]       -> Re-Encode-Test (muss byte-identisch sein)
//   node _tools/r705a.js dump <out.json> [datei] -> Records als JSON exportieren
//   node _tools/r705a.js build <in.json> <out.bin> [datei] -> Tabelle neu bauen und einsetzen
//   node _tools/r705a.js widths [datei]          -> max. Zeilenbreiten der Beschreibungen
'use strict';
const fs = require('fs');

const BASE = 0x292000;          // Modul-Ladeadresse (Datei = RAM - BASE)
const TAB_RAM = 0x2B66B4;       // Stringtabelle
const TAB_END = 0x2B75C8;       // 0x00-Terminator EU -> Tabellengroesse 0xF14
const DESC_TAB_RAM = 0x29FE02;  // 3-Byte-Eintraege je Item-Typ
const NAME_BASE = 0x4F;         // Record-Index Name von Typ 0
const DESC_BASE = 0x76;         // Record-Index Basis Beschreibung
const BITS = 10;
const FONT_W_RAM = 0x2A7BDC;    // Breitentabelle 8x12

// ---------- Mapping ----------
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
// Umlaute: Belegung wie _tools/font_umlauts.js (8x12-Patch)
const UMLAUT = { '\u00e4': 0x5B, '\u00f6': 0x5C, '\u00fc': 0x5D, '\u00df': 0x5E,
                 '\u00c4': 0x5F, '\u00d6': 0x60, '\u00dc': 0x7B };
for (const [ch, c] of Object.entries(UMLAUT)) CODE_OF.set(ch, c);
CODE_OF.set(' ', 0x20);   // Leerzeichen ist Code 0x20 (vor dem Fontbereich)
const UMLAUT_OF_CODE = new Map(Object.entries(UMLAUT).map(([ch, c]) => [c, ch]));

function codeOfChar(ch) {
  const c = CODE_OF.get(ch);
  if (c === undefined) throw new Error('Zeichen nicht im Buchfont: ' + JSON.stringify(ch));
  return c;
}

// ---------- Bitpacking ----------
function decodeRecord(buf, pos) {
  const len = buf[pos];
  const n = Math.floor((len * 8) / BITS);
  const codes = [];
  let bit = (pos + 1) * 8;
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let b = 0; b < BITS; b++) {
      v = (v << 1) | ((buf[bit >> 3] >> (7 - (bit & 7))) & 1);
      bit++;
    }
    codes.push(v);
  }
  return { len, codes };
}

function encodeRecord(codes) {
  const n = codes.length;
  const len = Math.ceil((n * BITS) / 8);          // minimaler ByteLen
  const out = Buffer.alloc(1 + len);
  out[0] = len;
  let bit = 8;                                    // Daten beginnen bei Byte 1
  for (const c of codes) {
    for (let b = BITS - 1; b >= 0; b--) {
      const v = (c >> b) & 1;
      if (v) out[bit >> 3] |= (0x80 >> (bit & 7));
      bit++;
    }
  }
  return out;
}

function textOfCodes(codes) {
  return codes.map(c => {
    if (c === 0x00) return '\u2400';   // Zeilenumbruch (Kontrollcode 0x00)
    if (c === 0x0F) return '\u240F';   // bedingter Umbruch (Kontrollcode 0x0F)
    if (c === 0x20) return ' ';
    if (UMLAUT_OF_CODE.has(c)) return UMLAUT_OF_CODE.get(c);
    if (c < 0x21) return `\\x${c.toString(16).padStart(2, '0')}`;
    return charOfCode(c) ?? `\\x${c.toString(16)}`;
  }).join('');
}

function codesOfText(text) {
  const codes = [];
  for (const ch of text) {
    if (ch === '\u2400') { codes.push(0x00); continue; }
    if (ch === '\u240F') { codes.push(0x0F); continue; }
    codes.push(codeOfChar(ch));
  }
  return codes;
}

// ---------- Tabelle ----------
function readTable(file) {
  const buf = fs.readFileSync(file);
  const start = TAB_RAM - BASE;
  const end = TAB_END - BASE;
  const recs = [];
  let pos = start;
  while (pos < end) {
    const len = buf[pos];
    if (len === 0) break;
    const { codes } = decodeRecord(buf, pos);
    recs.push({ index: recs.length, fileOff: pos, ram: BASE + pos, len, codes, text: textOfCodes(codes) });
    pos += 1 + len;
  }
  return { buf, start, end, recs, used: pos - start, limit: end - start };
}

function itemTable(buf) {
  const rows = [];
  for (let t = 0; t <= 0x27; t++) {
    const d = buf[DESC_TAB_RAM - BASE + 3 * t];
    rows.push({ type: t, nameIdx: NAME_BASE + t, descIdx: DESC_BASE + d, descRaw: d, a: buf[DESC_TAB_RAM - BASE + 3 * t + 1], b: buf[DESC_TAB_RAM - BASE + 3 * t + 2] });
  }
  return rows;
}

function fontWidths(buf) {
  const w = [];
  for (let i = 0; i <= 0x5D; i++) w.push(buf[FONT_W_RAM - BASE + i]);
  return w;
}
function pxWidth(buf, text, spacing = 2) {
  const w = fontWidths(buf);
  let sum = 0;
  for (const ch of text) {
    if (ch === ' ') { sum += 8; continue; }
    const c = CODE_OF.get(ch);
    if (c === undefined) sum += 8; else sum += w[c - 0x21] + spacing;
  }
  return sum;
}

// ---------- CLI ----------
const argv = process.argv.slice(2);
const cmd = argv[0] || 'list';
const looksLikeFile = s => s && /\.bin$/i.test(s);
const fileOf = (fallbackIdx) => looksLikeFile(argv[fallbackIdx]) ? argv[fallbackIdx] : '_work/PROGRAM004.bin';

if (cmd === 'list') {
  const t = readTable(fileOf(1));
  console.log(`# Tabelle RAM 0x${TAB_RAM.toString(16)}..0x${TAB_END.toString(16)}  genutzt ${t.used} / ${t.limit} B  (${t.recs.length} Records)`);
  for (const r of t.recs) console.log(`#${String(r.index).padStart(3)} @0x${r.fileOff.toString(16).padStart(6, '0')} RAM 0x${r.ram.toString(16)} len=${String(r.len).padStart(3)} n=${String(r.codes.length).padStart(3)} "${r.text}"`);
} else if (cmd === 'items') {
  const t = readTable(fileOf(1));
  const byIdx = new Map(t.recs.map(r => [r.index, r]));
  console.log('typ  Name-Rec  Beschr-Rec  NAME | BESCHREIBUNG');
  for (const it of itemTable(t.buf)) {
    const n = byIdx.get(it.nameIdx), d = byIdx.get(it.descIdx);
    console.log(`${String(it.type).padStart(2)}   #${it.nameIdx}      #${it.descIdx}       ${(n ? n.text : '??').padEnd(22)} | ${d ? d.text : '??'}`);
  }
} else if (cmd === 'roundtrip') {
  const t = readTable(fileOf(1));
  let bad = 0;
  for (const r of t.recs) {
    const re = encodeRecord(r.codes);
    const orig = t.buf.slice(r.fileOff, r.fileOff + 1 + r.len);
    if (!re.equals(orig)) {
      bad++;
      if (bad < 5) console.log(`#${r.index} NICHT identisch: orig=${orig.toString('hex')} neu=${re.toString('hex')}`);
    }
  }
  console.log(`Roundtrip: ${t.recs.length - bad}/${t.recs.length} Records byte-identisch`);
} else if (cmd === 'apply') {
  const inFile = argv[1], outFile = argv[2];
  const t = readTable(fileOf(3));
  const j = JSON.parse(fs.readFileSync(inFile, 'utf8'));
  const tr = j.translations || j;
  const chunks = [];
  let total = 0, changed = 0;
  const warn = [];
  for (let i = 0; i < t.recs.length; i++) {
    const rec = t.recs[i];
    let text = rec.text;
    if (Object.prototype.hasOwnProperty.call(tr, String(i))) { text = tr[String(i)]; changed++; }
    const codes = codesOfText(text);
    const enc = encodeRecord(codes);
    chunks.push(enc);
    total += enc.length;
    const d = enc.length - (rec.len + 1);
    if (Object.prototype.hasOwnProperty.call(tr, String(i)) && d !== 0) {
      console.log(`  #${String(i).padStart(3)}  ${rec.len + 1} -> ${enc.length} B  (${d > 0 ? '+' : ''}${d})  "${text.replace(/\u2400/g, '|').replace(/\u240F/g, '~')}"`);
    }
    // Layout-Pruefung
    for (const line of text.split('\u2400').join('\n').split('\u240F').join('\n').split('\n')) {
      const w = pxWidth(t.buf, line);
      if (w > 150) warn.push(`#${i}: Zeile ${w} px > 150 px: "${line}"`);
    }
    if (text.split('\u2400').length > 6) warn.push(`#${i}: mehr als 6 Zeilen`);
  }
  console.log(`Geaendert: ${changed} Records;  Gesamt ${total} / ${t.limit} B  (${t.limit - total} B Reserve)`);
  if (warn.length) { console.log('WARNUNGEN:'); for (const w of warn) console.log('  ' + w); }
  if (total > t.limit) {
    console.error(`FEHLER: Tabelle zu gross: ${total - t.limit} B zu viel (${total} / ${t.limit} B).`);
    console.error('Platz schaffen: _work/buch_de_compact.json (unsichtbare Debug-Records) oder Texte kuerzen.');
    process.exit(1);
  }
  const blob = Buffer.alloc(t.limit, 0);
  let p = 0;
  for (const c of chunks) { c.copy(blob, p); p += c.length; }
  const buf = Buffer.from(t.buf);
  blob.copy(buf, t.start);
  fs.writeFileSync(outFile, buf);
  console.log(`geschrieben: ${outFile}`);
} else if (cmd === 'check') {
  const inFile = argv[1];
  const t = readTable(fileOf(2));
  const j = JSON.parse(fs.readFileSync(inFile, 'utf8'));
  const tr = j.translations || j;
  let bad = 0, delta = 0;
  for (const k of Object.keys(tr)) {
    const i = parseInt(k, 10);
    const old = t.recs[i];
    const enc = encodeRecord(codesOfText(tr[k]));
    const lines = tr[k].split('\u2400').join('\n').split('\u240F').join('\n').split('\n');
    const widths = lines.map(l => pxWidth(t.buf, l));
    delta += enc.length - (old.len + 1);
    const ok = Math.max(...widths) <= 150 && lines.length <= 6;
    if (!ok) bad++;
    console.log(`#${String(i).padStart(3)} ${String(old.len + 1).padStart(3)}->${String(enc.length).padStart(3)} B (${String(enc.length - (old.len + 1)).padStart(3)})  max ${String(Math.max(...widths)).padStart(3)} px  ${lines.length} Z.  ${ok ? 'ok ' : '!! '} "${tr[k].replace(/\u2400/g, '|').replace(/\u240F/g, '~')}"`);
  }
  console.log(`Summe Delta: ${delta > 0 ? '+' : ''}${delta} B  ->  Tabellenbedarf ${3860 + delta} / 3860 B`);
  console.log(bad ? `${bad} Records mit Layout-Problem (Zeile > 150 px oder > 6 Zeilen)` : 'alle Records layout-ok');
} else if (cmd === 'dump') {
  const out = argv[1];
  const t = readTable(fileOf(2));
  const data = t.recs.map(r => ({ index: r.index, len: r.len, text: r.text }));
  fs.writeFileSync(out, JSON.stringify({ table: 'PROGRAM.004 0x2B66B4', limit: t.limit, records: data }, null, 1));
  console.log(`${out} geschrieben (${t.recs.length} Records, ${t.used}/${t.limit} B)`);
} else if (cmd === 'build') {
  const inFile = argv[1], outFile = argv[2];
  const t = readTable(fileOf(3));
  const j = JSON.parse(fs.readFileSync(inFile, 'utf8'));
  if (j.records.length !== t.recs.length) throw new Error(`Record-Anzahl ${j.records.length} != ${t.recs.length}`);
  const chunks = [];
  let total = 0;
  for (let i = 0; i < j.records.length; i++) {
    const r = j.records[i];
    if (r.index !== i) throw new Error('Index-Reihenfolge verletzt bei ' + i);
    const codes = codesOfText(r.text);
    const enc = encodeRecord(codes);
    chunks.push(enc);
    total += enc.length;
  }
  if (total > t.limit) {
    console.error(`\nFEHLER: Tabelle zu gross: ${total - t.limit} B zu viel (${total} / ${t.limit} B).`);
    console.error('Platz schaffen: _work/buch_de_compact.json (unsichtbare Debug-Records) oder Texte kuerzen.');
    process.exit(1);
  }
  const blob = Buffer.alloc(t.limit, 0);
  let p = 0;
  for (const c of chunks) { c.copy(blob, p); p += c.length; }
  const buf = Buffer.from(t.buf);
  blob.copy(buf, t.start);
  fs.writeFileSync(outFile, buf);
  console.log(`OK: ${total}/${t.limit} B benutzt (${t.limit - total} B Reserve), ${outFile} geschrieben`);
} else if (cmd === 'widths') {
  const t = readTable(fileOf(1));
  let maxD = 0, maxN = 0, worstD = '', worstN = '';
  for (const it of itemTable(t.buf)) {
    const d = t.recs[it.descIdx], n = t.recs[it.nameIdx];
    for (const line of (d ? d.text : '').split('\u2400').join('\n').split('\u240F').join('\n').split('\n')) {
      const w = pxWidth(t.buf, line);
      if (w > maxD) { maxD = w; worstD = line; }
    }
    const wn = pxWidth(t.buf, n ? n.text : '');
    if (wn > maxN) { maxN = wn; worstN = n ? n.text : ''; }
  }
  console.log(`max. Beschreibungszeile: ${maxD} px  "${worstD}"`);
  console.log(`max. Name:               ${maxN} px  "${worstN}"`);
  const sample = 'Geheimnisvolle Blume';
  console.log(`Beispiel "${sample}" = ${pxWidth(t.buf, sample)} px`);
} else {
  console.log('unbekannter Befehl. Siehe Kopfkommentar.');
}
