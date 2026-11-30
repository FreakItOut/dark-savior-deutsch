// wide_text.js — extrahiere 16-Bit-ASCII-Texttabellen aus 505/506 (EU + FR)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));

function wideText(b, st, en, except) {
  // b: Buffer; interpretiere BE16 als Zeichen, wenn hi=00/20-Bereich
  let out = '', start = null, runs = [];
  for (let o = st; o + 1 < en && o + 1 < b.length; o += 2) {
    const v = (b[o] << 8) | b[o + 1];
    const c = v >= 0x20 && v < 0x7f ? String.fromCharCode(v) : null;
    if (c !== null) { if (start === null) start = o; out += c; }
    else { if (start !== null) runs.push([start, o, out]); out = ''; start = null; }
  }
  return runs.filter(r => r[0] - r[1] >= 0 ? true : true);
}

for (const lab of ['D_SAVIOR/PROGRAM.505', 'D_SAVIOR/PROGRAM.506']) {
  for (const [tag, f] of [['EU', eu], ['FR', fr]]) {
    const b = f.readFile(lab);
    console.log('=== ' + lab + ' ' + tag);
    // scanne ganzes File auf Strings von >=6 16-Bit-ASCII-Zeichen
    let start = null, acc = '';
    for (let o = 0; o + 1 < b.length; o += 2) {
      const v = (b[o] << 8) | b[o + 1];
      const c = v >= 0x20 && v < 0x7f;
      if (c) { if (start === null) { start = o; acc = ''; } acc += String.fromCharCode(v); }
      else { if (start !== null && acc.length >= 6) console.log('  @' + start + '..' + (o) + ': "' + acc + '"'); start = null; }
    }
  }
}
