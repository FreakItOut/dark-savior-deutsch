// r162c.js — LZSS-Brute-Force, bewertet nach den LITERAL-Bytes (fuellunabhaengig)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const isLet = new Uint8Array(256), isTxt = new Uint8Array(256);
for (let c = 0x41; c <= 0x5a; c++) isLet[c] = 1;
for (let c = 0x61; c <= 0x7a; c++) isLet[c] = 1;
for (const c of [0x20, 0x2e, 0x2c, 0x27, 0x21, 0x3f, 0x3a, 0x2d, 0x22]) isTxt[c] = 1;
for (let c = 0x30; c <= 0x39; c++) isTxt[c] = 1;

function run(src, opt, maxLit) {
  const lits = [];
  let ip = 0, bitbuf = 0, bitcnt = 0;
  const { msb, flagLiteral, ob, lb, minLen } = opt;
  function nextBit() {
    if (bitcnt === 0) { if (ip >= src.length) return -1; bitbuf = src[ip++]; bitcnt = 8; }
    let b;
    if (msb) { b = (bitbuf >> 7) & 1; bitbuf = (bitbuf << 1) & 0xFF; }
    else { b = bitbuf & 1; bitbuf >>= 1; }
    bitcnt--; return b;
  }
  while (lits.length < maxLit && ip < src.length) {
    const f = nextBit(); if (f < 0) break;
    const isLit = flagLiteral ? (f === 1) : (f === 0);
    if (isLit) { lits.push(src[ip++]); continue; }
    let v = 0, ok = true;
    if (msb) { for (let i = 0; i < ob + lb; i++) { const b = nextBit(); if (b < 0) { ok = false; break; } v = (v << 1) | b; } }
    else { for (let i = 0; i < ob + lb; i++) { const b = nextBit(); if (b < 0) { ok = false; break; } v |= b << i; } }
    if (!ok) break;
  }
  return lits;
}
function score(lits) {
  if (lits.length < 200) return null;
  let l = 0, t = 0, sp = 0;
  const uniq = new Uint8Array(256);
  for (const c of lits) { if (isLet[c]) { l++; uniq[c] = 1; } if (isTxt[c]) t++; if (c === 0x20) sp++; }
  const n = lits.length;
  let u = 0; for (let i = 0; i < 256; i++) if (uniq[i]) u++;
  return { n, l: l / n, t: t / n, sp: sp / n, u };
}
const targets = [
  ['514', EU.readFile('D_SAVIOR/PROGRAM.514'), 0xAC],
  ['515', EU.readFile('D_SAVIOR/PROGRAM.515'), 0x7C],
  ['507', EU.readFile('D_SAVIOR/PROGRAM.507'), 0x1FC4],
  ['508', EU.readFile('D_SAVIOR/PROGRAM.508'), 0x211A],
];
const res = [];
for (const [nm, b, start] of targets) {
  const src = b.slice(start);
  for (const msb of [true, false])
    for (const flagLiteral of [true, false])
      for (const ob of [8, 9, 10, 11, 12, 13])
        for (const lb of [3, 4, 5])
          for (const minLen of [1, 2, 3]) {
            const opt = { msb, flagLiteral, ob, lb, minLen };
            const lits = run(src, opt, 8000);
            const s = score(lits);
            if (s && s.l > 0.6 && s.sp > 0.06 && s.sp < 0.35 && s.u > 15) res.push({ nm, ...opt, ...s, head: Buffer.from(lits.slice(0, 60)).toString('latin1').replace(/[^\x20-\x7e]/g, '.') });
          }
}
res.sort((a, b) => (b.l + b.t) - (a.l + a.t));
console.log('Kandidaten: ' + res.length);
for (const r of res.slice(0, 12)) {
  console.log('  ' + r.nm + ' msb=' + r.msb + ' flagLit=' + r.flagLiteral + ' ob=' + r.ob + ' lb=' + r.lb + ' min=' + r.minLen +
    ' | Lit=' + r.n + ' Buchst=' + (100 * r.l).toFixed(0) + '% Text=' + (100 * r.t).toFixed(0) + '% Sp=' + (100 * r.sp).toFixed(0) + '% uniq=' + r.u);
  console.log('     "' + r.head + '"');
}
