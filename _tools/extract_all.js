// extract_all.js – Schreibt alle ISO-Dateien beider Tracks nach _work/files_de/ und _work/files_fr/
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const list = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));

for (const [tag, bin] of [['de', deBin], ['fr', frBin]]) {
  const fsm = makeFsm(bin);
  const outDir = path.join(ROOT, '_work', 'files_' + tag);
  fs.mkdirSync(outDir, { recursive: true });
  let ok = 0;
  for (const f of list) {
    const rel = f.file.replace(/;/g, '_');
    const out = path.join(outDir, rel.replace(/\//g, '__'));
    try {
      const data = fsm.readFile(f.file);
      fs.writeFileSync(out, data);
      ok++;
    } catch (e) {
      console.error('FEHLER', f.file, e.message);
    }
  }
  console.log(tag + ':', ok, 'Dateien extrahiert nach', outDir);
}
