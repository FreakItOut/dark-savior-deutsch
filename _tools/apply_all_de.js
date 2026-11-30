// apply_all_de.js – Wendet deutsche Übersetzungen auf ALLE Vorkommen eines Slots an:
//   Modus 1: exakter Original-Slot-Byte-Block (Prefix + EN-Text + Terminator+NULs) auf der ganzen Disc.
//   Modus 2: nur der EN-Text (ohne Prefix) innerhalb der FR-geänderten Sektionsbereiche
//            (fängt Kopien mit anderem Prefix, z.B. anderen Sprite-Koordinaten).
// Basis: _project/text/de_slots.json (gleiche Felder wie apply_de.js).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
// CLI: --only "0BOOT,495"  --out "_dist\test-A"   → Subsets für Debugging
const argv = process.argv.slice(2);
const onlyIdx = argv.indexOf('--only');
const outIdx = argv.indexOf('--out');
const only = onlyIdx >= 0 ? argv[onlyIdx + 1] : null;
const OUT_DIR_OVERRIDE = outIdx >= 0 ? argv[outIdx + 1] : null;
const SRC_DISC = path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin');
const SRC_AUDIO = path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 2).bin');
const SRC_CUE = path.join(ROOT, 'Original_CD', 'Dark Savior (Europe).cue');
const OUT_DIR = OUT_DIR_OVERRIDE || path.join(ROOT, '_dist');
const slotsJs = JSON.parse(fs.readFileSync(path.join(ROOT, '_project', 'text', 'de_slots.json'), 'utf8'));
const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const extByName = Object.fromEntries(isoFiles.map(f => [f.file, f.extent]));
const sectorMap = sectorDiff.map || sectorDiff;

function discOff(extent, fileOff) { return (extent + Math.floor(fileOff / 2048)) * 2352 + 16 + (fileOff % 2048); }

const orig = fs.readFileSync(SRC_DISC);
const out = Buffer.from(orig); // patchen wir

// --- FR-geänderte Bereiche (disk-byte ranges im DE-Disc-Koordinatensystem) ---
const changedRanges = [];
for (const [label, lbas] of Object.entries(sectorMap)) {
  if (label === 'ISO-Struktur/IP.BIN' || label === 'FREI/nicht zugeordnet') continue;
  const ext = label === '0BOOT.BIN' ? 35 : extByName['D_SAVIOR/' + label] ?? extByName[label];
  if (ext === undefined) continue;
  for (const lba of lbas) {
    const base = lba * 2352;
    // Sektor auf dem DE-Disc-LBA-Raster: nur wenn LBA >= extent (bei 0BOOT passt das auch)
    changedRanges.push([base, base + 2048]);
  }
}
changedRanges.sort((a, b) => a[0] - b[0]);
// Bereiche könnten überlappen → normalisieren
const ranges = [];
for (const [a, b] of changedRanges) {
  if (ranges.length && a <= ranges[ranges.length - 1][1]) ranges[ranges.length - 1][1] = Math.max(ranges[ranges.length - 1][1], b);
  else ranges.push([a, b]);
}
const inChanged = off => {
  let lo = 0, hi = ranges.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; const [a, b] = ranges[m]; if (off < a) hi = m - 1; else if (off >= b) lo = m + 1; else return true; }
  return false;
};

// --- Slot-Definitionen ---
let slotList = slotsJs.slots;
if (only) {
  const parts = only.split(',').map(s => s.trim()).filter(Boolean);
  slotList = slotList.filter(s => parts.some(p =>
    (s.group && s.group === p) ||
    s.file.includes(p) ||
    s.file.replace('D_SAVIOR/', '').includes(p) ||
    ('' + s.off) === p
  ));
  console.log('Filter --only:', parts.join(','), '→', slotList.length, 'Slots');
}
const slots = slotList.map(s => {
  const ext = extByName[s.file];
  const dOff = discOff(ext, s.off);
  const origSlot = orig.slice(dOff, dOff + s.len);
  const de = Buffer.from(s.de, 'latin1');
  // Original-Text: von prefixLen bis zum Terminator (0xFF/0x00) oder Slot-Ende
  let textEnd = s.len;
  for (let k = s.prefixLen; k < s.len; k++) { if (origSlot[k] === 0xFF || origSlot[k] === 0x00) { textEnd = k; break; } }
  const enText = origSlot.slice(s.prefixLen, textEnd);
  // Ersatzblock wie in apply_de.js
  const repl = Buffer.alloc(s.len);
  if (s.prefixLen > 0) origSlot.copy(repl, 0, 0, s.prefixLen);
  de.copy(repl, s.prefixLen);
  if (s.term === 'FF') { repl[s.prefixLen + de.length] = 0xFF; }
  return { ...s, extent: ext, dOff, origSlot, de, enText, repl };
});

// --- Patch-Sammelstruktur ---
const patches = new Map(); // dOff -> {len, bytes, slot, mode}
const overlaps = [];
function tryAdd(dOff, len, bytes, slot, mode) {
  // Kollisionen mit bestehenden Patches prüfen
  for (const [o, p] of patches) {
    if (dOff < o + p.len && o < dOff + len) { overlaps.push({ dOff, len, slot: slot.file + '@' + slot.off, other: p.slot.file + '@' + p.slot.off }); return false; }
  }
  patches.set(dOff, { len, bytes, slot, mode });
  return true;
}

// Sortierung: längere EN-Texte zuerst (sonst überschreibt kurzes 'Time' das Slots 'Remaining Time' etc.)
slots.sort((a, b) => b.enText.length - a.enText.length);

// --- M1 (exakte Slot-Blöcke) und M2 (EN-Text in FR-Regionen) in einer Reihenfolge ---
const m1hits = [];
const m2hits = [];
for (const s of slots) {
  // M1: exakter Slotblock
  s.m1 = 0;
  let from = 0;
  while (true) {
    const i = out.indexOf(s.origSlot, from);
    if (i < 0) break;
    if (tryAdd(i, s.len, s.repl, s, 'M1')) { s.m1++; m1hits.push(i); }
    from = i + 1;
  }
  // M2: nur EN-Text, FR-geänderte Regionen (nur wenn M1 diesen Slot nicht ablief)
  s.m2 = 0;
  if (s.m1 === 0 && s.enText.length >= 5 && s.de.length <= s.enText.length) {
    for (const [a, b] of ranges) {
      let f2 = a;
      while (f2 + s.enText.length <= b) {
        const i = out.indexOf(s.enText, f2, b);
        if (i < 0 || i + s.enText.length > b) break;
        if (tryAdd(i, s.de.length, s.de, s, 'M2')) { s.m2++; m2hits.push(i); }
        f2 = i + 1;
      }
    }
  } else {
    s.m2skip = `enText ${s.enText.length} / de ${s.de.length}`;
  }
}

// --- Patches anwenden ---
let used = 0;
for (const [o, p] of [...patches.entries()].sort((a, b) => a[0] - b[0])) {
  p.bytes.copy(out, o);
  used += p.bytes.length;
}

// --- Ausgabe ---
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'de_track1.bin'), out);
const needAudio = !fs.existsSync(path.join(OUT_DIR, 'de_track2.bin')) || fs.statSync(path.join(OUT_DIR, 'de_track2.bin')).size !== fs.statSync(SRC_AUDIO).size;
if (needAudio) fs.copyFileSync(SRC_AUDIO, path.join(OUT_DIR, 'de_track2.bin'));
const cue = fs.readFileSync(SRC_CUE, 'utf8')
  .replace('Dark Savior (Europe) (Track 1).bin', 'de_track1.bin')
  .replace('Dark Savior (Europe) (Track 2).bin', 'de_track2.bin');
fs.writeFileSync(path.join(OUT_DIR, 'dark_savior_deutsch.cue'), cue);

const sha = crypto.createHash('sha256').update(out).digest('hex');
fs.writeFileSync(path.join(ROOT, 'Patch_DE', 'patch_all_de_meta.json'), JSON.stringify({
  date: new Date().toISOString(),
  out_sha256: sha, changedPatches: patches.size, overlaps: overlaps.length,
  slots: slots.map(s => ({ file: s.file, off: s.off, len: s.len, de: s.de, origText: s.enText.toString('latin1'), mode1Hits: s.m1, mode2Hits: s.m2, mode2skip: s.m2skip || null, m1Positions: m1hits.filter(h => Math.abs(h - s.dOff) < 3).length }))
}, null, 2));

console.log(`Patches angewendet: ${patches.size} Blöcke, ${used} Bytes`);
console.log(`Kollisionen übersprungen: ${overlaps.length}`);
console.log(`SHA256: ${sha}`);
for (const s of slots) {
  const label = `${s.file}@${s.off}`;
  console.log(`${label.padEnd(30)} M1=${s.m1} M2=${s.m2}${s.m2skip ? ' (skip: ' + s.m2skip + ')' : ''}\t| ${s.de}`);
}
if (overlaps.length) console.log('Übersprungene Kollisionen:', JSON.stringify(overlaps.slice(0, 5), null, 2));
