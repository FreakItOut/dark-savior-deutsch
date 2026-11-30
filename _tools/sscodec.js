// sscodec.js — Der 507-Codec-Test: Struktur + LZSS-Varianten + die Textsuche
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');
console.log('EU-507: ' + E.length + ' B');
console.log('Die ersten 64 B: ' + E.slice(0, 64).toString('hex').match(/.{2}/g).join(' '));
const h = {};
for (const b of E) h[b] = (h[b] || 0) + 1;
console.log('Top-12 Bytes: ' + Object.entries(h).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ':' + v).join(' '));
console.log('Distinct Bytes: ' + Object.keys(h).length);

// Die Pattern-Suche: die bekannten Zeilen, encoding-unabhaengig, alle Strides 1-8
const LINES = ['responsible for the killing.', 'that one of the team members is', 'the rumor has it'];
for (const line of LINES) {
  const n = line.length;
  let found = [];
  for (let stride = 1; stride <= 8; stride++) {
    for (let off = 0; off < stride; off++) {
      const L = E.length;
      for (let s = off; s + stride * n <= L; s++) {
        let ok = true;
        for (let i = 0; i < n && ok; i++) {
          for (let j = i + 1; j < n; j++) {
            if ((line[i] === line[j]) !== (E[s + stride * i] === E[s + stride * j])) { ok = false; break; }
          }
        }
        if (ok) found.push('s' + stride + '/o' + off + '@0x' + s.toString(16));
      }
    }
  }
  console.log('\n"' + line + '": ' + found.length + ' Treffer' + (found.length ? ': ' + found.slice(0, 6).join(' ') : ''));
}

// LZSS-Test (die Standard-Variante: Flagbyte, 1 = literal, 0 = 12-bit-Offset + 4-bit-Laenge)
function lzss(src, winStart, minLen) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const flags = src[i++];
    for (let bit = 0; bit < 8 && i < src.length; bit++) {
      if (flags & (1 << bit)) out.push(src[i++]);
      else {
        const b1 = src[i++], b2 = src[i++];
        if (b1 === undefined || b2 === undefined) break;
        const off = ((b2 & 0x0F) << 8) | b1;
        const len = (b2 >> 4) + minLen;
        const start = out.length - off - 1;
        if (start < 0) { out.push(b1); continue; }
        for (let k = 0; k < len; k++) out.push(out[start + k] || 0);
      }
    }
  }
  return Buffer.from(out);
}
for (const [name, minLen] of [['LZSS-3', 3], ['LZSS-2', 2], ['LZSS-4', 4]]) {
  const d = lzss(E, 0, minLen);
  const ascii = [];
  let run = '';
  for (const b of d) {
    if (b >= 32 && b < 127) run += String.fromCharCode(b);
    else { if (run.length >= 8) ascii.push(run); run = ''; }
  }
  if (run.length >= 8) ascii.push(run);
  console.log('\n' + name + ': ' + d.length + ' B, die ASCII-Runs: ' + ascii.length);
  console.log('  ' + ascii.slice(0, 8).join(' | '));
}
