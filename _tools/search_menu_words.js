// search_menu_words.js – Findet Hauptmenü/Tracklist-Begriffe als Unicode-Bytevorkommen.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const d = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const CONTEXT = 24;
function toTxt(buf) {
  return buf.toString('latin1').replace(/[\x00-\x08\x0a-\x1f]/g, c => '{' + c.charCodeAt(0).toString(16).padStart(2, '0') + '}');
}
function labelOf(discByte) {
  const lba = Math.floor(discByte / 2352);
  if (lba < 35) return null;
  const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
  let best = null;
  for (const f of isoFiles) {
    const e = f.extent;
    if (e === undefined) continue;
    if (e <= lba && (!best || e > best.extent)) best = f;
  }
  if (!best) return null;
  const off = (lba - best.extent) * 2048 + ((discByte - lba * 2352) - 16);
  return `${best.file}@${off}`;
}
function hits(s) {
  const pat = Buffer.from(s, 'latin1');
  let pos = 0, h = [];
  while (true) { const i = d.indexOf(pat, pos); if (i < 0) break; h.push(i); pos = i + 1; }
  return h;
}
for (const s of ['Sound Test', 'SoundTEST', 'Sound TEST', 'Press Start', 'Start\0', 'Title Screen', 'Begin', 'Erase']) {
  const h = hits(s);
  console.log(`--- "${s}" Treffer: ${h.length}`);
  for (const i of h.slice(0, 8)) {
    const ctx = toTxt(d.slice(Math.max(0, i - CONTEXT), i + s.length + CONTEXT));
    console.log('   disc' + '@' + i + ' [' + (labelOf(i) || '?') + '] | ' + ctx);
  }
}
