// find_french.js – Suche französischen Text in PROGRAM-Dateien (FR vs DE Disc)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frFsm = makeFsm(frBin), deFsm = makeFsm(deBin);
const word = (process.argv[2] || 'VOUS ').toUpperCase();
const files = process.argv[3] ? process.argv[3].split(',') : ['PROGRAM.011','PROGRAM.024','PROGRAM.050','PROGRAM.052','PROGRAM.056','PROGRAM.063','PROGRAM.069','PROGRAM.078','PROGRAM.081','PROGRAM.089','PROGRAM.101','PROGRAM.102','PROGRAM.107','PROGRAM.412','PROGRAM.495','PROGRAM.496'];
for (const prog of files) {
  const fr = frFsm.readFile('D_SAVIOR/' + prog);
  const de = deFsm.readFile('D_SAVIOR/' + prog);
  const hits = [];
  let idx = 0;
  const needle = Buffer.from(word, 'latin1');
  while ((idx = fr.indexOf(needle, idx)) !== -1) {
    const ctx = fr.slice(Math.max(0, idx - 30), idx + 40).toString('latin1').replace(/[^\x20-\x7e]/g, '·');
    hits.push({ idx, ctx });
    idx += word.length;
  }
  const hitsDe = [];
  idx = 0;
  while ((idx = de.indexOf(needle, idx)) !== -1) { hitsDe.push(idx); idx += word.length; }
  console.log(`${prog}: FR ${hits.length} Treffer für "${word}" (DE: ${hitsDe.length})`);
  hits.slice(0, 8).forEach(h => console.log(`   @${h.idx}: ${JSON.stringify(h.ctx)}`));
}
