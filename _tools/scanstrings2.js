// scanstrings2.js – Scannt die DE-Disc auf formatierte Textslots (dupliziert scanstrings.js-Basis) mit Wortformtest.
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

function tokenOk(t) {
  // echte Wörter: Form "abc"/"Abc"/"ABC"/"Abc'x"/"AB-CD"/"A1"/"a1"/"abc123"...
  if (!/^[A-Za-z']{3,8}([-' ]?([A-Za-z']{1,6}|[0-9]{1,4})|d{0})$/.test(t)) {
    // Erlaube auch kurze Tokens wie "Yes"/"no"/"a"/"i"
    return /^[A-Za-z]{1,8}(['-][A-Za-z]{1,8})*$/.test(t);
  }
  return true;
}

function scan(buf) {
  const res = [];
  let i = 0;
  while (i < buf.length) {
    if (isPrint(buf[i])) {
      let j = i;
      while (j < buf.length && (isPrint(buf[j]) || buf[j] === 0xfe)) j++;
      if (j < buf.length && buf[j] === 0xff && (j - i) >= 5 && (j - i) <= 400) {
        const txt = buf.slice(i, j).toString('latin1');
        // Heuristik: mind. 1 echtes Token UND mind. 1 Trennzeichen ODER 2 Tokens
        const words = txt.split(/\s+/).filter(Boolean);
        const good = words.filter(w => tokenOk(w.replace(/[^A-Za-z0-9'-]/g, '')));
        const strong = good.length >= 2 || (good.length === 1 && /[?!:.\-]/.test(txt)) || (txt.length >= 8 && good.length >= 1);
        if (strong) {
          res.push({ off: i, len: j + 1 - i, txt });
        }
      }
      i = j + 1;
    } else i++;
  }
  return res;
}

function frTextAt(frBuf, off) {
  if (!frBuf || off >= frBuf.length) return null;
  let j = off;
  while (j < frBuf.length && (isPrint(frBuf[j]) || frBuf[j] === 0xfe)) j++;
  if (j < frBuf.length && frBuf[j] === 0xff) {
    const t = frBuf.slice(off, j).toString('latin1');
    if ((t.match(/[A-Za-z]/g) || []).length >= 3) return t;
  }
  return null;
}

const summary = [];
for (const f of fileIndex) {
  const rel = f.file.replace('D_SAVIOR/', 'D_SAVIOR__');
  let buf;
  try { buf = deFsm.readFile(f.file); } catch (e) { continue; }
  const hits = scan(buf);
  if (!hits.length) continue;
  let frBuf = null;
  try { frBuf = frFsm.readFile(f.file); } catch (e) {}
  const enriched = [];
  const md = [];
  for (const h of hits) {
    const fr = frTextAt(frBuf, h.off);
    const isFr = fr !== null;
    enriched.push({ ...h, fr, isFr });
    md.push(`@${h.off} (len ${h.len}) EN ${h.txt.replace(/\x0d/g, '').replace(/[\x00-\x1f]/g, m => '\\x' + m.charCodeAt(0).toString(16).padStart(2, '0'))}`);
    md.push(`             ${isFr ? 'FR ' + fr.replace(/[\x00-\x1f]/g, m => '\\x' + m.charCodeAt(0).toString(16).padStart(2, '0')) : '   (FR unverändert)'}`);
  }
  fs.writeFileSync(path.join(outDir, rel + '.md'), md.join('\n') + '\n');
  fs.writeFileSync(path.join(outDir, rel + '.json'), JSON.stringify(enriched, null, 2));
  summary.push({ file: f.file, count: hits.length, frTranslated: enriched.filter(e => e.isFr).length });
}
fs.writeFileSync(path.join(ROOT, '_work', 'alltext_summary.json'), JSON.stringify(summary, null, 2));
const total = summary.reduce((s, e) => s + e.count, 0);
console.log('Dateien:', summary.length, '| Slots:', total);
for (const s of summary.sort((a, b) => b.frTranslated - a.frTranslated).slice(0, 25)) console.log(`${s.frTranslated}/${s.count}\t${s.file}`);
