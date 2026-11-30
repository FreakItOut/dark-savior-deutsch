// r166a.js — Woerterbuch-Test: [Laenge][Daten]-Kette im 5065-Byte-Block
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const JP = makeFsm(fs.readFileSync('Original_CD_JP/Dark Savior (Japan) (Track 1).bin'));

function bank(nm) {
  const b = EU.readFile('D_SAVIOR/PROGRAM.' + nm);
  const ptr = b.readUInt32BE(4) - 0x2B9000;
  return { b, ptr, size: b.readUInt16BE(ptr) };
}
console.log('=== Woerterbuch-Kandidat: 5065 B ab Bank+0x0A (507) ===');
const A = bank('507');
const S = A.ptr + A.size;          // 0x1FC4+0x0A = 0x1FCE
const E = S + 5065;
console.log('Bereich: 0x' + S.toString(16) + ' .. 0x' + E.toString(16));

// Walker: [len][len Bytes]
function walk(b, s, e, lenSize) {
  let o = s, n = 0, maxLen = 0, sum = 0;
  while (o < e && n < 5000) {
    const L = lenSize === 1 ? b[o] : b.readUInt16BE(o);
    if (L === 0) { o += lenSize; n++; continue; }        // 0 = leerer Eintrag
    if (o + lenSize + L > e) return { ok: false, n, o, L, maxLen, sum };
    sum += L; if (L > maxLen) maxLen = L;
    o += lenSize + L; n++;
  }
  return { ok: o === e, n, o, L: -1, maxLen, sum };
}
for (const ls of [1, 2]) {
  const r = walk(A.b, S, E, ls);
  console.log('  Laengenfeld ' + ls + ' Byte: ' + (r.ok ? 'EXAKT bis Blockende' : 'bricht bei 0x' + r.o.toString(16) + ' (Rest ' + (E - r.o) + ' B, naechste Laenge 0x' + (r.L >>> 0).toString(16) + ')') +
    ' | Eintraege=' + r.n + ', maxLaenge=' + r.maxLen + ', Summe=' + r.sum);
}

// Struktur-Vergleich EU vs JP: ist der Block in beiden gleich aufgebaut?
console.log('');
console.log('=== Vergleich EU / JP ===');
function bankJP(nm) {
  const b = JP.readFile('D_SAVIOR/PROGRAM.' + nm);
  const ptr = b.readUInt32BE(4) - 0x2C0000;
  return { b, ptr, size: b.readUInt16BE(ptr) };
}
const J = bankJP('507');
console.log('JP 507: Bank@0x' + J.ptr.toString(16) + ', u16=0x' + J.size.toString(16));
const JS = J.ptr + J.size;
console.log('  JP Blockbeginn: ' + J.b.slice(JS, JS + 16).toString('hex'));
console.log('  EU Blockbeginn: ' + A.b.slice(S, S + 16).toString('hex'));
const rj = walk(J.b, JS, J.b.length, 1);
console.log('  JP Walker(1): ' + (rj.ok ? 'exakt bis Dateiende' : 'bricht bei 0x' + rj.o.toString(16)) + ' | Eintraege=' + rj.n + ', maxLaenge=' + rj.maxLen, 'Dateiende=0x' + J.b.length.toString(16));

// Wo endet der EU-Block wirklich? Naechster bekannter Zeiger: 0xDFAC
console.log('');
console.log('=== Was liegt nach 0x3397 im EU-507? ===');
for (let o = 0x3390; o < 0x33c0; o += 16) {
  let h = '', a = '';
  for (let k = o; k < o + 16; k++) { h += A.b[k].toString(16).padStart(2, '0') + ' '; const c = A.b[k]; a += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.'; }
  console.log('  0x' + o.toString(16) + ': ' + h + ' ' + a);
}
