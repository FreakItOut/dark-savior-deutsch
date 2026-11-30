// apply_patch.js – Wendet den französischen Patch auf den EU-Track 1 an -> _work/fr_track1.bin
// Läuft ggf. in einem Durchgang (113 MB, völlig unkritisch).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin');
const PATCH = path.join(ROOT, '_work', 'fr_patch.json');
const OUT = path.join(ROOT, '_work', 'fr_track1.bin');

const P = JSON.parse(fs.readFileSync(PATCH, 'utf8'));
const src = fs.readFileSync(SRC);
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
console.log('Track 1 Größe:', src.length, '(erwartet', P.size + ')');
if (src.length !== P.size) throw new Error('Größe falsch');
const srcSha = sha(src);
console.log('Quelle-SHA256:', srcSha);
let target;
if (srcSha === P.source_sha256) {
  target = Buffer.from(src);
} else if (srcSha === P.target_sha256) {
  console.log('Quelle ist bereits der FRENCH-Track 1; benutze direkt.');
  fs.writeFileSync(OUT, src);
  process.exit(0);
} else {
  throw new Error('SHA256 stimmt nicht mit dem erwarteten Original überein!');
}

for (const r of P.records) {
  const data = Buffer.from(r.data, 'base64');
  if (r.offset < 0 || r.offset + data.length > target.length) throw new Error('Patch außerhalb: ' + r.offset);
  data.copy(target, r.offset);
}
const outSha = sha(target);
console.log('Ziel-SHA256 (anja):', outSha);
console.log('Ziel-SHA256 (Patch):', P.target_sha256, outSha === P.target_sha256 ? 'OK' : 'FEHLER!');
if (outSha !== P.target_sha256) throw new Error('Verifikation fehlgeschlagen');
fs.writeFileSync(OUT, target);
console.log('Geschrieben:', OUT);
