// verify506de.js — Liest die DE-506-Tabelle aus dem gebauten Track zurück (Parser-Grammatik)
const fs = require('fs');
const path = require('path');
const { makeFsm, PAY, DATAOFF } = require('./iso_fs');
const TRACK = process.argv[2] || 'C:\\ds_deutsch\\de_track1.bin';

const bin = fs.readFileSync(TRACK);
// extent of PROGRAM.506 ähnlich iso_files.json: extent*2352+16 Direktzugriff
const isoFiles = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '_work', 'iso_files_de.json'), 'utf8'));
const ext = isoFiles.filter(f => /PROGRAM\.506/.test(f.file))[0].extent;
// Payload-Bytes extrahieren (2048 per Sektor)
const secs = Math.ceil(152997 / 2048);
const buf = Buffer.alloc(2048 * secs);
for (let s = 0; s < secs; s++) bin.copy(buf, s * 2048, (ext + s) * PAY + DATAOFF, (ext + s) * PAY + DATAOFF + 2048);

const START = 150788, END = 152638;
let o = START, idx = 0, err = 0;
while (o < END && idx < 60) {
  const len = (buf[o] << 8) | buf[o + 1];
  if (len === 0 || len > 240) { console.log('STOP @ record ' + idx + ' len=' + len); err++; break; }
  const en = o + 2 + len;
  let txt = '';
  for (let k = o + 2; k < en; k += 2) { const v = (buf[k] << 8) | buf[k + 1]; txt += (v >= 0x20 && v < 0x7f) ? String.fromCharCode(v) : '[' + v.toString(16) + ']'; }
  const t = (buf[en] << 8) | buf[en + 1];
  if (t !== 0) { console.log('! kein 0000 bei #' + idx); err++; break; }
  console.log('#' + idx + ' n=' + (len / 2) + ' "' + txt + '"');
  o = en + 2; idx++;
}
console.log(err ? 'FEHLER: ' + err : 'OK: alle ' + idx + ' Records grammatikalisch wie EU');
if (!err && (END - START) - o > 0) console.log('Zero-Padding nach letzter Record: ' + ((END - START) - o) + ' B (erwartet)');
