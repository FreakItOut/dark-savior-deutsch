// ss4files.js — Der Pattern-Scan ueber ALLE Script-Dateien (507/508/509/517)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const typed = 'Though.....the rumor has it....that one of the team membe';
const L4 = 'responsible for the killing.';

for (const file of ['507', '508', '509', '517']) {
  const B = eu.readFile('D_SAVIOR/PROGRAM.' + file);
  if (!B) { console.log(file + ': nicht gefunden'); continue; }
  const res = [];
  for (const [name, line] of [['typed57', typed], ['L4-28', L4]]) {
    const n = line.length;
    let count = 0, first = -1;
    for (let stride = 1; stride <= 4; stride++) {
      for (let off = 0; off < stride; off++) {
        for (let s = off; s + stride * n <= B.length; s++) {
          let ok = true;
          for (let i = 0; i < n && ok; i++) {
            for (let j = i + 1; j < n; j++) {
              if ((line[i] === line[j]) !== (B[s + stride * i] === B[s + stride * j])) { ok = false; break; }
            }
          }
          if (ok) { count++; if (first < 0) first = s; }
        }
      }
    }
    res.push(name + '=' + count + (first >= 0 ? '@0x' + first.toString(16) : ''));
  }
  console.log(file + ' (' + B.length + ' B): ' + res.join(' '));
}
