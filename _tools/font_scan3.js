// font_scan3.js — SCHAERFERER Font-Scan: Tiles muessen echten Ink (4..45 Pixel) haben,
// maximal 4 Paletten, Hintergrund dominant, und >=24 Tiles Run. Danach direkte
// ASCII-ART-Ausgabe der Top-Regionen (r8), damit Buchstaben lesbar sind.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));

function tileStats(buf, off) {
  const count = new Uint16Array(16);
  for (let i = 0; i < 32; i++) { const v = buf[off + i]; count[v >> 4]++; count[v & 0xF]++; }
  let distinct = 0;
  for (let i = 0; i < 16; i++) if (count[i] > 0) distinct++;
  const ink = 64 - count[0];              // Nicht-Farbe-0
  return { distinct, ink };
}
function isFontTile(st) { return st.distinct <= 4 && st.ink >= 4 && st.ink <= 45; }

const results = [];
for (const f of isoFiles) {
  const label = f.file;
  if (!(label === '0BOOT.BIN' || label.startsWith('D_SAVIOR/'))) continue;
  let buf; try { buf = euFsm.readFile(label); } catch (e) { continue; }
  const nT = Math.floor(buf.length / 32);
  let run = 0, runStart = -1;
  for (let t = 0; t < nT; t++) {
    if (isFontTile(tileStats(buf, t * 32))) { if (run === 0) runStart = t; run++; }
    else { if (run >= 24) results.push({ label, start: runStart, len: run }); run = 0; }
  }
  if (run >= 24) results.push({ label, start: runStart, len: run });
}
results.sort((x, y) => y.len - x.len);
console.log('Regionen mit >=24 Ink-Tiles je <=4 Paletten:', results.length);
for (const r of results.slice(0, 20)) console.log(`  ${r.label}@t${r.start} len=${r.len}`);
fs.writeFileSync(path.join(ROOT, '_work', 'font_candidates3.json'), JSON.stringify(results.slice(0, 80), null, 2));

function decodeTile(buf, off, layout) {
  const px = new Uint8Array(64);
  if (layout === 'r8') {
    for (let y = 0; y < 8; y++) for (let xp = 0; xp < 4; xp++) {
      const b = buf[off + y * 4 + xp];
      px[y * 8 + xp * 2] = (b >> 4) & 0xF; px[y * 8 + xp * 2 + 1] = b & 0xF;
    }
  } else {
    for (let col = 0; col < 8; col++) for (let rp = 0; rp < 4; rp++) {
      const b = buf[off + col * 4 + rp];
      px[(rp * 2) * 8 + col] = (b >> 4) & 0xF; px[(rp * 2 + 1) * 8 + col] = b & 0xF;
    }
  }
  return px;
}
console.log('\n===== ASCII-ART der Top-4-Regionen (r8) =====');
for (const r of results.slice(0, 4)) {
  const buf2 = euFsm.readFile(r.label);
  const maxT = Math.min(r.len, 32); // weniger fuer Lesbarkeit
  console.log(`\n--- ${r.label}@t${r.start} (${r.len} Tiles) ---`);
  for (let g = 0; g < maxT; g += 4) {
    const rows = [];
    for (let rr = 0; rr < 8; rr++) rows.push('');
    for (let k = 0; k < 4; k++) {
      const t = r.start + g + k; if (t * 32 + 32 > buf2.length) break;
      const px = decodeTile(buf2, t * 32, 'r8');
      for (let rr = 0; rr < 8; rr++) { let s = ''; for (let c = 0; c < 8; c++) s += px[rr * 8 + c] === 0 ? '.' : (px[rr * 8 + c] <= 3 ? '#' : '@'); rows[rr] += s + ' '; }
    }
    for (const line of rows) console.log(line);
  }
}
