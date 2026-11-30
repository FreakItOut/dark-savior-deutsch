// r251a.js — Laengenpraefixierte 16-Bit-Stringtabellen in PROGRAM.506 vollstaendig lesen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));

function parseTable(d) {
  const out = [];
  for (let p = 0; p + 8 < d.length; p++) {
    // u32 BE Laenge

    const len = d.readUInt32BE(p);
    if (len < 2 || len > 400 || (len & 1)) continue;
    // danach 16-Bit-Zeichen, dann 00 00
    let ok = true, s = '';
    for (let k = 0; k < len; k += 2) {
      const c = d[p + 4 + k], hi = d[p + 4 + k + 1];
      if (hi !== 0 || c < 0x20 || c >= 0x7f) { ok = false; break; }
      s += String.fromCharCode(c);
    }
    if (!ok) continue;
    if (d[p + 4 + len] !== 0 || d[p + 4 + len + 1] !== 0) continue;
    out.push({ off: p, len, s });
    p += 4 + len + 1;
  }
  return out;
}

for (const [tag, F] of [['EU', EU], ['FR', FR]]) {
  const d = F.readFile('D_SAVIOR/PROGRAM.506');
  const t = parseTable(d);
  console.log('\n===== ' + tag + ' PROGRAM.506: ' + t.length + ' Strings');
  for (const e of t) console.log('0x' + e.off.toString(16).padStart(6, '0') + ' len=' + String(e.len).padStart(3) + ': ' + JSON.stringify(e.s));
}
