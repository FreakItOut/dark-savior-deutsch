// r743a.js — FR-Track1 aus den Patcher-Records bauen und gegen EU diffen
const fs = require('fs');
const crypto = require('crypto');
const P = require('../_work/fr_records.json');
const t = Buffer.from(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
for (const r of P.records) {
  const d = Buffer.from(r.data, 'base64');
  d.copy(t, r.offset);
}
const sha = crypto.createHash('sha256').update(t).digest('hex');
console.log('sha256:', sha);
console.log('Ziel: ', P.target);
console.log('OK:', sha === P.target);
fs.writeFileSync('_work/fr_track1.bin', t);
