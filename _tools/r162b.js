// r162b.js — Parametrisierter LZSS/LZ77-Brute-Force (288+ Varianten)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

const isTxt = new Uint8Array(256);
for (const c of [0x20, 0x2e, 0x2c, 0x27, 0x21, 0x3f, 0x3a, 0x2d, 0x22, 0x28, 0x29]) isTxt[c] = 1;
for (let c = 0x30; c <= 0x39; c++) isTxt[c] = 1;
for (let c = 0x41; c <= 0x5a; c++) isTxt[c] = 1;
for (let c = 0x61; c <= 0x7a; c++) isTxt[c] = 1;

function lzss(src, max, opt) {
  const out = Buffer.alloc(max);
  let op = 0, ip = 0, bitbuf = 0, bitcnt = 0;
  const { msb, flagLiteral, ob, lb, minLen, fill } = opt;
  const winStart = 0;
  function nextBit() {
    if (bitcnt === 0) { if (ip >= src.length) return -1; bitbuf = src[ip++]; bitcnt = 8; }
    let b;
    if (msb) { b = (bitbuf >> 7) & 1; bitbuf = (bitbuf << 1) & 0xFF; }
    else { b = bitbuf & 1; bitbuf >>= 1; }
    bitcnt--;
    return b;
  }
  while (op < max && ip < src.length) {
    const f = nextBit();
    if (f < 0) break;
    const isLit = flagLiteral ? (f === 1) : (f === 0);
    if (isLit) { out[op++] = src[ip++]; continue; }
    // Match: offset (ob bits) + length (lb bits), beide Reihenfolgen probieren
    let v = 0;
    if (msb) { for (let i = 0; i < ob + lb; i++) { const b = nextBit(); if (b < 0) { v = -1; break; } v = (v << 1) | b; } }
    else { for (let i = 0; i < ob + lb; i++) { const b = nextBit(); if (b < 0) { v = -1; break; } v |= b << i; } }
    if (v < 0) break;
    const mask = (1 << ob) - 1;
    // Variante A: offset zuerst (hoch), dann Laenge
    let off = (v >> lb) & mask, len = v & ((1 << lb) - 1);
    if (len === 0) len = (1 << lb); // manche Formate: 0 = volle Laenge
    len += minLen;
    let sp = op - off - 1;
    if (sp < 0) sp += 0; // Fenster startet am Ausgabebeginn
    for (let i = 0; i < len && op < max; i++) { out[op] = (sp >= 0 && sp < op) ? out[sp] : fill; op++; sp++; }
  }
  return out.slice(0, op);
}
function score(buf) {
  if (buf.length < 64) return -1;
  let t = 0, sp = 0;
  for (const c of buf) { if (isTxt[c]) t++; if (c === 0x20) sp++; }
  return { ratio: t / buf.length, sp: sp / buf.length };
}

const targets = [
  ['514', EU.readFile('D_SAVIOR/PROGRAM.514'), 0xAC],
  ['515', EU.readFile('D_SAVIOR/PROGRAM.515'), 0x7C],
  ['507', EU.readFile('D_SAVIOR/PROGRAM.507'), 0x1FC4],
];
const results = [];
for (const [nm, b, start] of targets) {
  const src = b.slice(start);
  for (const msb of [true, false])
    for (const flagLiteral of [true, false])
      for (const ob of [8, 9, 10, 11, 12, 13])
        for (const lb of [4, 5])
          for (const minLen of [1, 2, 3, 4])
            for (const fill of [0x00, 0x20]) {
              const opt = { msb, flagLiteral, ob, lb, minLen, fill };
              const out = lzss(src, 20000, opt);
              const sc = score(out);
              if (sc.ratio > 0.6 && sc.sp > 0.08) results.push({ nm, ...opt, len: out.length, ...sc, out });
            }
}
results.sort((a, b) => b.ratio - a.ratio);
console.log('Varianten mit >60% Textzeichen: ' + results.length);
for (const r of results.slice(0, 10)) {
  console.log('  ' + r.nm + ' msb=' + r.msb + ' flagLit=' + r.flagLiteral + ' ob=' + r.ob + ' lb=' + r.lb + ' minLen=' + r.minLen + ' fill=0x' + r.fill.toString(16) +
    ' -> ' + r.len + ' B, Text ' + (100 * r.ratio).toFixed(0) + '%, Spaces ' + (100 * r.sp).toFixed(0) + '%');
  console.log('     "' + r.out.slice(0, 100).toString('latin1').replace(/[^\x20-\x7e]/g, '.') + '"');
}
if (!results.length) console.log('  (keine)');
