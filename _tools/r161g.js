// r161g.js — Bit-Packing-Test (5/6/7 Bit) + 514/515-Tabellenstruktur
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const isLet = new Uint8Array(256), isTxt = new Uint8Array(256);
for (let c = 0x41; c <= 0x5a; c++) isLet[c] = 1;
for (let c = 0x61; c <= 0x7a; c++) isLet[c] = 1;
for (const c of [0x20, 0x2e, 0x2c, 0x27, 0x21, 0x3f, 0x3a, 0x2d, 0x22]) isTxt[c] = 1;
for (let c = 0x30; c <= 0x39; c++) isTxt[c] = 1;

function unpack(b, s, n, bits, lsbFirst, off) {
  const out = [];
  let acc = 0, accBits = 0;
  for (let i = s; i < s + n; i++) {
    const byte = b[i];
    if (lsbFirst) { acc |= byte << accBits; } else { acc = (acc << 8) | byte; }
    accBits += 8;
    while (accBits >= bits) {
      let v;
      if (lsbFirst) { v = acc & ((1 << bits) - 1); acc >>>= bits; }
      else { v = (acc >>> (accBits - bits)) & ((1 << bits) - 1); acc &= (1 << (accBits - bits)) - 1; }
      accBits -= bits;
      out.push(v);
    }
  }
  return out;
}
function scoreArr(arr) {
  let l = 0, t = 0;
  for (const v of arr) { const c = v & 0xff; if (isLet[c]) l++; if (isTxt[c]) t++; }
  return { l: l / arr.length, t: t / arr.length };
}
function testRegion(label, b, ranges) {
  console.log('=== ' + label + ' ===');
  const hits = [];
  for (const [s, n] of ranges) {
    for (const bits of [5, 6, 7]) {
      for (const lsb of [false, true]) {
        for (const off of [0]) {
          const arr = unpack(b, s, Math.min(n, 2048), bits, lsb, off);
          const sc = scoreArr(arr);
          if (sc.l > 0.7 && sc.t > 0.85) hits.push({ s, bits, lsb, ...sc, sample: arr.slice(0, 48).map(v => (v >= 32 && v < 127) ? String.fromCharCode(v) : '.').join('') });
        }
      }
    }
  }
  if (!hits.length) console.log('  kein Treffer (5/6/7 bit, beide Bitreihenfolgen)');
  for (const h of hits.slice(0, 8)) console.log('  @0x' + h.s.toString(16) + ' ' + h.bits + 'bit ' + (h.lsb ? 'LSB' : 'MSB') + ' Buchst=' + (100 * h.l).toFixed(0) + '% Text=' + (100 * h.t).toFixed(0) + '%  "' + h.sample + '"');
}
const f514 = EU.readFile('D_SAVIOR/PROGRAM.514');
const f515 = EU.readFile('D_SAVIOR/PROGRAM.515');
const f507 = EU.readFile('D_SAVIOR/PROGRAM.507');

// Tabellen von 514/515 ausgeben
for (const [nm, b] of [['514', f514], ['515', f515]]) {
  console.log('=== PROGRAM.' + nm + ' Kopf (u16-Paare ab 0) ===');
  let s = '';
  for (let i = 0; i < 0x60; i += 4) {
    s += '[' + b.readUInt16BE(i).toString(16) + ',' + b.readUInt16BE(i + 2).toString(16) + '] ';
  }
  console.log('  ' + s);
}
const ranges514 = [];
for (let o = 0x200; o + 2048 < f514.length; o += 2048) ranges514.push([o, 2048]);
const ranges515 = [];
for (let o = 0x200; o + 2048 < f515.length; o += 2048) ranges515.push([o, 2048]);
testRegion('PROGRAM.514', f514, ranges514);
testRegion('PROGRAM.515', f515, ranges515);
testRegion('PROGRAM.507 Skript', f507, [[0x1FC4, 2048], [0x2400, 2048], [0x8000, 2048], [0x11000, 2048]]);
