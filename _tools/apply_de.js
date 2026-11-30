// apply_de.js – Wendet die deutschen Slot-Übersetzungen (de_slots.json) auf eine Kopie
// der originalen EU Track1 (.bin) an, erzeugt _dist/de-Disc und Patch-Metadaten.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SRC_DISC = path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin');
const SRC_AUDIO = path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 2).bin');
const SRC_CUE = path.join(ROOT, 'Original_CD', 'Dark Savior (Europe).cue');
const OUT_DIR = path.join(ROOT, '_dist');
const slotsJs = JSON.parse(fs.readFileSync(path.join(ROOT, '_project', 'text', 'de_slots.json'), 'utf8'));
const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));

const extByName = Object.fromEntries(isoFiles.map(f => [f.file, f.extent]));

function discOff(extent, fileOff, raw = true) {
  const s = Math.floor(fileOff / 2048), r = fileOff % 2048;
  return raw ? (extent + s) * 2352 + 16 + r : (extent + s) * 2048;
}

const disc = fs.readFileSync(SRC_DISC);
const patch = { notes: [], records: [], errors: [] };
let bytesChanged = 0;

for (const s of slotsJs.slots) {
  const extent = extByName[s.file];
  if (extent === undefined) { patch.errors.push('Unbekannte Datei: ' + s.file); continue; }
  const dOff = discOff(extent, s.off);
  const de = Buffer.from(s.de, 'latin1');
  const need = s.prefixLen + de.length + (s.term === 'FF' ? 1 : 0); // FF braucht einen Terminator
  if (need > s.len) {
    patch.errors.push(`Slot zu kurz: ${s.file}@${s.off}: braucht ${need} bytes > len ${s.len} (Prefix ${s.prefixLen} + de ${de.length})`);
    continue;
  }
  const before = Buffer.from(disc.slice(dOff, dOff + s.len));
  const buf = Buffer.alloc(s.len);
  // 1) Prefix bytes aus Original übernehmen
  if (s.prefixLen > 0) before.copy(buf, 0, 0, s.prefixLen);
  // 2) de Text
  if (s.term === 'NUL') {
    de.copy(buf, s.prefixLen);          // die NULs bleiben die in buf 0
    // hier braucht man Extra-NULs passieren; das Padding bleibt 0x00
  } else { // 'FF'
    de.copy(buf, s.prefixLen);
    buf[s.prefixLen + de.length] = 0xFF;
  }
  disc.write(buf.toString('latin1'), dOff, 'latin1');
  const after = disc.slice(dOff, dOff + s.len);
  let diff = 0; for (let i = 0; i < Math.max(before.length, after.length); i++) if (before[i] !== after[i]) diff++;
  bytesChanged += diff;
  patch.records.push({ off: dOff, len: s.len, data: after.toString('base64'), slot: { file: s.file, off: s.off } });
  patch.notes.push(`${s.file}@${s.off} => ${JSON.stringify(after.toString('latin1').replace(/[\0-\x08\x0b-\x1f]/g, c => '\\x' + c.charCodeAt(0).toString(16).padStart(2, '0')))} (diff ${diff})`);
}

// SHA256 des fertigen Track 1
const crypto = require('crypto');
const sha = crypto.createHash('sha256').update(disc).digest('hex');

// Verzeichnis + Ausgabe
fs.mkdirSync(OUT_DIR, { recursive: true });
const outBins = path.join(OUT_DIR, 'Dark Savior German (Track 1).bin');
fs.writeFileSync(outBins, disc);

// Audio kopieren (wenn nicht vorhanden)
const outAudio = path.join(OUT_DIR, 'Dark Savior German (Track 2).bin');
const needAudio = !fs.existsSync(outAudio) || fs.statSync(outAudio).size !== fs.statSync(SRC_AUDIO).size;
if (needAudio) { fs.copyFileSync(SRC_AUDIO, outAudio); console.log('Audio-Track kopiert.'); }

// .cue erzeugen
const cue = fs.readFileSync(SRC_CUE, 'utf8')
  .replace('Dark Savior (Europe) (Track 1).bin', 'Dark Savior German (Track 1).bin')
  .replace('Dark Savior (Europe) (Track 2).bin', 'Dark Savior German (Track 2).bin');
fs.writeFileSync(path.join(OUT_DIR, 'Dark Savior German.cue'), cue);

// Metadaten (Patch-Datensätze, für späteren HTML-Patcher konvertierbar)
const meta = {
  source: path.join('Original_CD', 'Dark Savior (Europe) (Track 1).bin'),
  source_sha256: sha.match(/^.{20}/)[0] + '…',
  out: 'Dark Savior German (Track 1).bin',
  out_sha256: sha,
  track2_source_sha256:null, // wie Original
  dateien: { track1Source: SRC_DISC, track1OutSHa256: sha, changedBytes: bytesChanged },
  patch: patch
};
fs.writeFileSync(path.join(ROOT, 'Patch_DE', 'patch_de_meta.json'), JSON.stringify(meta, null, 2));

console.log(`Bytes geändert: ${bytesChanged}`);
console.log(`out SHA256: ${sha}`);
for (const n of patch.notes) console.log('  ' + n);
if (patch.errors.length) { console.log('FEHLER:'); for (const e of patch.errors) console.log('  ' + e); process.exitCode = 1; }
