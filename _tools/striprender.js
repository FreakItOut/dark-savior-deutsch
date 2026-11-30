// striprender.js — Die [payload][7c c7]-Records als Nebeneinander-Streifen rendern (der Text!)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

function nib(v) { return v === 0 ? ' ' : v <= 3 ? '.' : v <= 7 ? '+' : v <= 0xb ? '#' : '@'; }
// Die Zone in [payload][7c c7]-Records zerlegen: der Marker = das Paar (0x7c, 0xc7) — hmm:
// Im Dump: `... 29 7c c7 9b aa ...` — der Marker = 7c c7? oder = c7 allein? Payload-Ende = 7c?c7?
// Test: splitte an den c7-Bytes (das c7 = das Marker-Byte!)
function splitRecords(b, st, en) {
  const recs = [];
  let cur = [];
  for (let o = st; o < en; o++) {
    cur.push(b[o]);
    if (b[o] === 0xc7 && b[o - 1] === 0x7c) { cur.pop(); cur.pop(); recs.push(cur); cur = []; }
  }
  return recs;
}
function renderStrips(recs, tag, pxPerByte) {
  // Jeder Record = ein vertikaler Streifen: height = rec.length*pxPerByte, width = 8 px?? 
  // Einfacher: die Records = die horizontalen Zeilen! width = len*2 px
  console.log('== ' + tag + ' (' + recs.length + ' Records)');
  for (const rec of recs) {
    let line = '';
    for (const v of rec) line += nib(v >> 4) + nib(v & 15);
    console.log(line);
  }
  console.log('');
}
const J24 = jp.readFile('D_SAVIOR/PROGRAM.024'), F24 = fr.readFile('D_SAVIOR/PROGRAM.024'), E24 = eu.readFile('D_SAVIOR/PROGRAM.024');
const recsJ = splitRecords(J24, 141100, 142060);
const recsF = splitRecords(F24, 141100, 142060);
const recsE = splitRecords(E24, 141100, 142060);
console.log('Records: JP=' + recsJ.length + ' FR=' + recsF.length + ' EU=' + recsE.length);
console.log('JP-Record-Längen: ' + recsJ.map(r => r.length).join(','));
console.log('FR-Record-Längen: ' + recsF.map(r => r.length).join(','));
console.log('EU-Record-Längen: ' + recsE.map(r => r.length).join(','));
console.log('');
renderStrips(recsJ, 'JP.024 (die Records als Zeilen)');
renderStrips(recsF, 'FR.024 (die Records als Zeilen)');
renderStrips(recsE, 'EU.024 (die Records als Zeilen)');
