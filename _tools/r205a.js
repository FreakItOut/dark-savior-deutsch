// r205a.js — Suche nach einer 8x8-1bpp-Glyphentabelle (Alphabet-Lauf)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const files = process.argv.slice(2);
for (const name of files) {
  const B = EU.readFile(name);
  console.log('=== ' + name + '  ' + B.length + ' B ===');
  // zusammenhaengende Laeufe nicht-leerer 8-Byte-Bloecke
  const runs = [];
  let s = -1;
  for (let o = 0; o + 8 <= B.length; o += 8) {
    let ink = 0;
    for (let k = 0; k < 8; k++) for (let b = 0; b < 8; b++) if ((B[o + k] >> b) & 1) ink++;
    if (ink > 0) { if (s < 0) s = o; }
    else { if (s >= 0) { runs.push([s, o - 8]); s = -1; } }
  }
  if (s >= 0) runs.push([s, B.length - 8]);
  runs.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
  for (const [a, b] of runs.slice(0, 5)) {
    const n = (b - a) / 8 + 1;
    console.log('  Lauf 0x' + a.toString(16) + '-0x' + b.toString(16) + '  ' + n + ' Glyphen');
  }
}
