// extract_patch_files.js – Extrahiert die in der deutschen Disc gepatchten Dateien aus
// _dist/de_track1.bin in ein Ordnerlayout:
//     _dist/patch-files-de/0BOOT.BIN
//     _dist/patch-files-de/D_SAVIOR/PROGRAM.439
//     _dist/patch-files-de/D_SAVIOR/PROGRAM.495
// (Vorlage für Knight0fDragon's SegaSaturnPatcher "Create New Patch": Ordnerinhalte
//  per Drag&Drop einfügen, Verzeichnisstruktur beibehalten, Create Patch.)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const bin = fs.readFileSync(path.join(ROOT, '_dist', 'de_track1.bin'));
const fsm = makeFsm(bin);
const out = path.join(ROOT, '_dist', 'patch-files-de');
for (const f of ['0BOOT.BIN', 'D_SAVIOR/PROGRAM.439', 'D_SAVIOR/PROGRAM.495']) {
  const data = fsm.readFile(f);
  const dest = path.join(out, f);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, data);
  const origFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
  const orig = origFsm.readFile(f);
  let diff = 0;
  for (let i = 0; i < Math.max(orig.length, data.length); i++) if (orig[i] !== data[i]) diff++;
  console.log(f.padEnd(22), 'size', data.length, 'geänderte Bytes gegenüber Original:', diff);
}
console.log('SSP-Quelllayout bereit in:', out);
