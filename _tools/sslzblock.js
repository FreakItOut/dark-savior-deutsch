// sslzblock.js — Der LZSS-Test auf dem ECHTEN Dialogblock @0x1FC4 (42,5 KB!)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');
const BLOCK = E.slice(0x1FC4, 0xC6D8);
console.log('Der Dialogblock: ' + BLOCK.length + ' B (0x1FC4-0xC6D8)');

function lzss(src, msb, split, minlen, initFill) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const flags = src[i++];
    for (let bit = 0; bit < 8 && i < src.length; bit++) {
      const set = msb ? (flags & (0x80 >> bit)) : (flags & (1 << bit));
      if (set) out.push(src[i++]);
      else {
        const b1 = src[i++], b2 = src[i++];
        if (b1 === undefined) break;
        let off, len;
        if (split === '12/4') { off = ((b2 & 0x0F) << 8) | b1; len = (b2 >> 4) + minlen; }
        else if (split === '11/5') { off = ((b2 & 0x07) << 8) | b1; len = (b2 >> 3) + minlen; }
        else { off = ((b2 & 0x1F) << 8) | b1; len = (b2 >> 5) + minlen; }
        const start = out.length - off - 1;
        if (start < 0) { out.push(initFill); continue; }
        for (let k = 0; k < len; k++) out.push(out[start + k] || 0);
      }
    }
    if (out.length > 300000) break;
  }
  return Buffer.from(out);
}
function asciiRuns(b, min) {
  const runs = [];
  let run = '';
  for (const x of b) {
    if (x >= 32 && x < 127) run += String.fromCharCode(x);
    else { if (run.length >= min) runs.push(run); run = ''; }
  }
  if (run.length >= min) runs.push(run);
  return runs;
}
for (const msb of [false, true]) for (const split of ['12/4', '11/5', '13/3']) for (const minlen of [2, 3]) {
  const d = lzss(BLOCK, msb, split, minlen, 0x20);
  const runs = asciiRuns(d, 14);
  const score = runs.length;
  if (score > 0) console.log((msb ? 'MSB' : 'LSB') + '/' + split + '/min' + minlen + ': ' + d.length + ' B, ' + runs.length + ' ASCII-Runs: ' + runs.slice(0, 4).join(' | '));
  else console.log((msb ? 'MSB' : 'LSB') + '/' + split + '/min' + minlen + ': ' + d.length + ' B, 0 Runs');
}
