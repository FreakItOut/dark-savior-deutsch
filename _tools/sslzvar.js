// sslzvar.js — Der LZSS-Varianten-Test auf der Dialogseite @0xDFD4
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');
const typed = 'Though.....the rumor has it....that one of the team membe';
const L4 = 'responsible for the killing.';

function lzss(src, opts) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const flags = src[i++];
    for (let bit = 0; bit < 8 && i < src.length; bit++) {
      const set = opts.msb ? (flags & (0x80 >> bit)) : (flags & (1 << bit));
      if (set) out.push(src[i++]);
      else {
        const b1 = src[i++], b2 = src[i++];
        if (b1 === undefined || b2 === undefined) break;
        let off, len;
        if (opts.split === '12/4') { off = ((b2 & 0x0F) << 8) | b1; len = (b2 >> 4) + opts.minlen; }
        else if (opts.split === '11/5') { off = ((b2 & 0x07) << 8) | b1; len = (b2 >> 3) + opts.minlen; }
        else { off = ((b2 & 0x1F) << 8) | b1; len = (b2 >> 5) + opts.minlen; }
        const start = out.length - off - 1;
        if (start < 0) { out.push(b1); continue; }
        for (let k = 0; k < len; k++) out.push(out[start + k] || 0);
      }
    }
  }
  return Buffer.from(out);
}
function charStream(b) {
  const st = [];
  for (let i = 0; i + 1 < b.length; i++) {
    if ((b[i] === 0x20 || b[i] === 0x41 || b[i] === 0x01) && b[i + 1] <= 0x40) { st.push(b[i + 1]); i++; }
  }
  return st;
}
function patSearch(line, st) {
  const n = line.length;
  for (let s = 0; s + n <= st.length; s++) {
    let ok = true;
    for (let i = 0; i < n && ok; i++) for (let j = i + 1; j < n; j++) {
      if ((line[i] === line[j]) !== (st[s + i] === st[s + j])) { ok = false; break; }
    }
    if (ok) return s;
  }
  return -1;
}
const START = 0xDFD4, LEN = 0x572;
const src = E.slice(START, START + LEN);
let best = [];
for (const msb of [false, true]) for (const split of ['12/4', '11/5', '13/3']) for (const minlen of [2, 3]) {
  const d = lzss(src, { msb, split, minlen });
  const st = charStream(d);
  const h1 = patSearch(typed, st), h4 = patSearch(L4, st);
  const score = (h1 >= 0 ? 1000 : 0) + (h4 >= 0 ? 1000 : 0) + st.length;
  best.push({ opts: (msb ? 'MSB' : 'LSB') + '/' + split + '/min' + minlen, len: d.length, chars: st.length, h1, h4, score });
}
best.sort((a, b) => b.score - a.score);
for (const b of best.slice(0, 8)) console.log(b.opts + ': dekomp=' + b.len + ' chars=' + b.chars + ' typed@' + b.h1 + ' L4@' + b.h4);
