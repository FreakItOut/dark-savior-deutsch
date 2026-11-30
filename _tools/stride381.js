// stride381.js — FR/JP 381 Textzone stride-4 Records aligned ab 166751 (+header @166746)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const F = fr.readFile('D_SAVIOR/PROGRAM.381'), J = jp.readFile('D_SAVIOR/PROGRAM.381'), E = eu.readFile('D_SAVIOR/PROGRAM.381');
const ST = 166751, N = 30 * 4; // Region bis 166871
const PAR = (b) => { const r = []; for (let o = ST; o < ST + N * 4; o += 4) r.push([b[o], b[o+1], b[o+2], b[o+3]]); return r; };
const RF = PAR(F), RJ = PAR(J), RE = PAR(E);

for (let i = 0; i < N; i++) {
  const f = RF[i].map(v => v.toString(16).padStart(2, '0')).join(' ');
  const j = RJ[i].map(v => v.toString(16).padStart(2, '0')).join(' ');
  const e = RE[i] ? RE[i].map(v => v.toString(16).padStart(2, '0')).join(' ') : 'MISSING';
  const flag = (F[ST+i*4] !== J[ST+i*4]) ? '*' : '='; // erster Byte gleich?
  console.log('i' + i + '  FR[' + f + ']  JP[' + j + '] ' + flag + '  EU[' + e + ']');
}
