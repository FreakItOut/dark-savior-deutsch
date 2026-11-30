// scan_fr_text.js – Findet in fr_track1.bin alle "lesbaren" Textfenster (Druckbare + 0xFE + 0x01-Akzent-Escape),
//  terminiert mit 0xFF oder 0x00 und mit mindestens 5 Buchstaben. Ausgabe mit Disk-Offset und Dateikontext.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const b = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
// ISO-Detail: 0BOOT.BIN extent=35, sonst D_SAVIOR extents
const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_fr.json'), 'utf8'));
const extByName = Object.fromEntries(isoFiles.map(f => [f.file, f.extent]));

// Suche druckbare Runs mit erlaubten Steuerbytes (0xFE, 0x01) und 0xFF/0x00-Terminatoren
function fileFor(discByte) {
  // Umkehrabbildung: wenn segment in extent lief, dann ist das extent=35 für 0BOOT (Anfang),
  // sonst D_SAVIOR/PROGRAM.* mit kleinstem extent <= discByte/2352
  const lba = Math.floor(discByte / 2352);
  if (lba < 35) return null;
  let best = null;
  for (const f of isoFiles) {
    if (!f.file.startsWith('D_SAVIOR/') && f.file !== '0BOOT.BIN') continue;
    const e = f.extent;
    if (e === undefined) continue;
    if (e <= lba && (!best || e > best.extent)) best = f;
  }
  if (!best) return null;
  const fileOff = (lba - best.extent) * 2048 + ((discByte - lba * 2352) - 16);
  return `${best.file} @${fileOff}`;
}

const res = [];
let i = 0;
const D = b.length;
while (i < D) {
  const c = b[i];
  if ((c >= 0x20 && c <= 0x7e) || c === 0x01) {   // 0x01 = FR-Akzent-Escape pro Text
    let j = i, printable = 0, letters = 0;
    while (j < D) {
      const c2 = b[j];
      if (c2 >= 0x20 && c2 <= 0x7e) { printable++; if ((c2 >= 0x61 && c2 <= 0x7a) || (c2 >= 0x41 && c2 <= 0x5a)) letters++; j++; }
      else if (c2 === 0x01) { j++; } // Akzent-Byte
      else if (c2 === 0xFE) { j++; }
      else break;
    }
    // Terminator
    if (j < D && (b[j] === 0xFF || b[j] === 0x00) && letters >= 5 && printable >= letters * 2 && j - i >= 6 && j - i <= 400) {
      const seg = b.slice(i, j);
      res.push({ disc: i, file: fileFor(i) || '?', len: j + 1 - i, txt: seg.toString('latin1').replace(/\x01/g, '{ACC}') });
      i = j;
    } else {
      i++;
    }
  } else i++;
}
fs.writeFileSync(path.join(ROOT, '_work', 'fr_text_scan.json'), JSON.stringify(res, null, 2));
console.log('Gefundene Lesetextfenster:', res.length);
const md = [];
let last = '';
for (const r of res) {
  const key = (r.file || '').split(' ')[0];
  if (key !== last) { md.push('## ' + r.file.replace(/ @[0-9]+/, '') + (r.file ? ' @' + (r.file.match(/@(\d+)/) || [])[1] : '')); last = key; }
  md.push(`disc@${r.disc} (len ${r.len}) ${r.txt}`);
}
// Gruppiert nach Datei ausgeben
const lines = [];
let cur = null;
for (const r of res) {
  const f = (r.file || '?');
  if (f !== cur) { lines.push('\n## ' + f); cur = f; }
  lines.push(`disc@${r.disc} (len ${r.len}) ${r.txt}`);
}
fs.writeFileSync(path.join(ROOT, '_work', 'fr_text_scan.md'), lines.join('\n') + '\n');
