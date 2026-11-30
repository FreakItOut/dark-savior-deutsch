// delta_hunt.js — Findet UI-Strings UNABHAENGIG von der Zeichen-Codierung:
// sucht das Delta-Muster (Abstand zwischen aufeinanderfolgenden Zeichen) eines
// bekannten Textes in jedem File der Disc. Deckt ab: ASCII, ASCII+Shift,
// +0x80, additive Substitutionscodes, 2-Bytes-pro-Zeichen, Nibble-Codierung.
// CLI: node _tools/delta_hunt.js [fileFilter]
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));

// Bekannte Screen-Texte (aus den Emulator-Screenshots des Users)
const PATTERNS = [
  'PRESS START BUTTON',
  'NOW LOADING',
  'NOW  LOADING',
  'SOUND TEST',
  'A ROLE-PLAYING FABLE',
  'START',
  'ERASE',
];

function deltas(s) { const d = []; for (let i = 1; i < s.length; i++) d.push(s.charCodeAt(i) - s.charCodeAt(i - 1)); return d; }

// true wenn Stream an pos dem Delta-Muster folgt (in Bytewelt)
function matchByte(buf, pos, d) {
  for (let k = 0; k < d.length; k++) if ((buf[pos + k + 1] - buf[pos + k]) !== d[k]) return false;
  return true;
}
// Nibblewelt: 2 Zeichen pro Byte? hier相反: 1 Zeichen = 1 Nibble
function nibbles(buf) { const n = new Array(buf.length * 2); for (let i = 0; i < buf.length; i++) { n[2 * i] = buf[i] >> 4; n[2 * i + 1] = buf[i] & 15; } return n; }
function matchNib(nstr, pos, d) {
  for (let k = 0; k < d.length; k++) { const diff = (nstr[pos + k + 1] - nstr[pos + k] + 16) % 16; const dd = ((d[k] % 16) + 16) % 16; if (diff !== ((dd % 16) + 16) % 16) return false; }
  return true;
}
// 2-Byte pro Zeichen: Deltas auf Sprachebene ( LE16 stream? ) — pruefe Deltas der Even-Bytes
function matchWide(buf, pos, d) {
  for (let k = 0; k < d.length; k++) if ((buf[pos + 2 * (k + 1)] - buf[pos + 2 * k]) !== d[k]) return false;
  return true;
}

const files = isoFiles.map(f => f.file).filter(f => f === '0BOOT.BIN' || f.startsWith('D_SAVIOR/'));
const filter = process.argv[2] || '';
const hits = [];
for (const label of files) {
  if (filter && !label.includes(filter)) continue;
  let buf; try { buf = euFsm.readFile(label); } catch (e) { continue; }
  for (const pat of PATTERNS) {
    const d = deltas(pat);
    for (let i = 0; i + pat.length <= buf.length; i++) {
      if (matchByte(buf, i, d)) hits.push({ file: label, off: i, mode: 'byte', pat, bytes: Array.from(buf.slice(i, i + pat.length)) });
    }
    const nb = matchNib === null ? null : nibbles(buf);
    for (let i = 0; i + pat.length <= nb.length; i++) {
      if (matchNib(nb, i, d)) hits.push({ file: label, off: i, mode: 'nibble', pat, bytes: Array.from(buf.slice(i >> 1, (i >> 1) + pat.length)) });
    }
    if (buf.length >= 2 * pat.length) {
      for (let i = 0; i + 2 * pat.length <= buf.length; i++) if (matchWide(buf, i, d)) hits.push({ file: label, off: i, mode: 'wide', pat, bytes: Array.from(buf.slice(i, i + 2 * pat.length)) });
    }
  }
}
console.log('Treffer gesamt:', hits.length);
for (const h of hits.slice(0, 80)) {
  const bhex = h.bytes.map(v => v.toString(16).padStart(2, '0')).join(' ');
  const bach = h.bytes.map(v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.').join('');
  console.log(`${h.mode.padEnd(6)} ${h.pat.padEnd(22)} ${h.file}@${h.off}  [${bhex}]  ${bach}`);
}
fs.writeFileSync(path.join(ROOT, '_work', 'delta_hunt.json'), JSON.stringify(hits, null, 2));
console.log('→ ' + path.join(ROOT, '_work', 'delta_hunt.json'));
