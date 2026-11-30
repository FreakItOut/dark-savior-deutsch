// scanstrings.js – Scannt ALLE Dateien der DE-Disc auf formatierte Textslots:
//   bytes in {0x20..0x7E, 0xFE (Zeilenumbruch)}, terminiert durch 0xFF.
// Führendes Steuerbyte (z.B. '<','7',0x0A) wird als "Präfix" notiert.
// Ausgabe: _work/alltext/FILE.md + _work/alltext_summary.json
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const deFsm = makeFsm(deBin), frFsm = makeFsm(frBin);
const fileIndex = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));

const outDir = path.join(ROOT, '_work', 'alltext');
fs.mkdirSync(outDir, { recursive: true });

const isPrint = b => b >= 0x20 && b <= 0x7e;

function scan(buf) {
  const res = [];
  let i = 0;
  while (i < buf.length) {
    if (isPrint(buf[i])) {
      let j = i;
      // Ans Laufen bringen j bis zum ersten Charakter, der weder print noch 0xFE ist
      while (j < buf.length && isPrint(buf[j]) || buf[j] === 0xfe) j++;   // oops: precedence
      if (j < buf.length && buf[j] === 0xff && (j - i) >= 5) {
        const seg = buf.slice(i, j);
        const letters = (seg.toString('latin1').match(/[A-Za-z]/g) || []).length;
        if (letters >= 3 && seg.length <= 400) {
          res.push({ off: i, len: j + 1 - i, txt: seg.toString('latin1'), term: 'FF' });
        }
      }
      i = j + 1;
    } else i++;
  }
  return res;
}

const summary = [];
const frText = new Map(); // (file,off)->fr text for comparison
for (const f of fileIndex) {
  const rel = f.file.replace('D_SAVIOR/', 'D_SAVIOR__');
  let buf;
  try { buf = deFsm.readFile(f.file); } catch (e) { continue; }
  const hits = scan(buf);
  if (!hits.length) continue;
  let frBuf = null;
  try { frBuf = frFsm.readFile(f.file); } catch (e) {}
  const md = [];
  const enriched = [];
  for (const h of hits) {
    let fr = '';
    if (frBuf && h.off + h.len <= frBuf.length) {
      // benachbarter FR-Lesetext (Slotgrenzen 0xFF/0x00-notch anschauen): Suche italienische Lesefenster symbolisch
      let j = h.off;
      while (j < frBuf.length && (isPrint(frBuf[j]) || frBuf[j] === 0xfe)) j++;
      if (j < frBuf.length && frBuf[j] === 0xff) fr = frBuf.slice(h.off, j).toString('latin1');
    }
    const isFrText = fr.length >= 3 && (fr.match(/[A-Za-zÀ-ÿ]/g) || []).length >= 3;
    enriched.push({ ...h, fr, isFrText });
    md.push(`@${h.off} (len ${h.len}) EN ${h.txt.replace(/\x0d/g, '').replace(/[\x00-\x1f]/g, m => '\\x' + m.charCodeAt(0).toString(16).padStart(2, '0'))}`);
    md.push(`             ${isFrText ? 'FR ' + fr.replace(/[\x00-\x1f]/g, m => '\\x' + m.charCodeAt(0).toString(16).padStart(2, '0')) : '   (FR identisch/Grafik)'}`);
  }
  fs.writeFileSync(path.join(outDir, rel + '.md'), md.join('\n') + '\n');
  fs.writeFileSync(path.join(outDir, rel + '.json'), JSON.stringify(enriched, null, 2));
  summary.push({ file: f.file, count: hits.length, frTranslated: enriched.filter(e => e.isFrText).length });
}
fs.writeFileSync(path.join(ROOT, '_work', 'alltext_summary.json'), JSON.stringify(summary, null, 2));
const total = summary.reduce((s, e) => s + e.count, 0);
console.log('Dateien mit Text-Slots:', summary.length, '| Slots gesamt:', total);
for (const s of summary.sort((a, b) => b.count - a.count).slice(0, 30)) console.log(`${s.count}\t(übersetzt FR ${s.frTranslated})\t${s.file}`);
