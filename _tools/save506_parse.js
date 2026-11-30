// save506_parse.js — vollständiges Parsing der 506-Save-Texttabelle (EU + FR)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const A = eu.readFile('D_SAVIOR/PROGRAM.506'), F = fr.readFile('D_SAVIOR/PROGRAM.506');

// Tabelle: Suche Start: erstes [len][ascii][0000]-Muster ab ~150760
const START = 150788; // erster len-Wert = 0x0052 ("Start game …")
function parse(b, st, tag) {
  console.log('== ' + tag + ' (ab @' + st + ')');
  let o = st, idx = 0;
  const out = [];
  while (o + 2 < b.length) {
    const len = (b[o] << 8) | b[o + 1];
    // sanity: len < 200 und Folge aus器的 printable/glyph und Endterminator
    if (len === 0 || len > 240) break;
    let ok = true, chars = [], en = o + 2 + len;
    for (let k = o + 2; k < en; k += 2) {
      const v = (b[k] << 8) | b[k + 1];
      ok = ok && (v >= 0x20 && v <= 0xff && !(v >= 0x100));
      chars.push(v);
    }
    if (!ok) break;
    const t0 = (b[en] << 8) | b[en + 1];
    if (t0 !== 0) { console.log('  ! kein 0000-Terminator bei Eintrag ' + idx + ' (endet @' + en + ', folgend=' + t0.toString(16) + ')'); break; }
    let txt = '';
    for (const v of chars) txt += (v >= 0x20 && v < 0x7f) ? String.fromCharCode(v) : '[' + v.toString(16) + ']';
    out.push({ idx, at: o, len, n: len / 2, txt, end: en + 2 });
    console.log('  #' + idx + ' @' + o + ' n=' + (len / 2) + ' "' + txt + '"');
    o = en + 2; idx++;
  }
  console.log('  ENDE @' + o + ' (rest bytes: ' + (b.length - o) + ')');
  return out;
}
console.log('A len', A.length, 'F len', F.length);
parse(A, START, 'EU');
parse(F, START, 'FR');
// Was ist nach der Tabelle?
function dh(b, st, en, tag) {
  console.log('-- ' + tag);
  for (let o = st; o < en; o += 16) {
    let s = String(o).padStart(7) + ' ';
    for (let k = o; k < o + 16 && k < en && k < b.length; k++) s += b[k].toString(16).padStart(2, '0') + ' ';
    console.log(s);
  }
}
dh(A, 152650, 152800, 'EU tail ab 152650');
dh(F, 152600, 152800, 'FR tail ab 152600');
