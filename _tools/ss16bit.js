// ss16bit.js — Die Save-State-Suche im 16-BIT-Format (BE16 [00,XX] pro Zeichen)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
console.log('Save-State: ' + ss.length + ' B');

// Das "What was that just now?"-Pattern im 16-Bit-Format:
// Die Zeichen = BE16: [00, W] [00, h] [00, a] [00, t] [00, sp] [00, w] [00, a] [00, s] ...
// Die Byte-Offsets: die char-k = die Bytes [k*2, k*2+1]
// Die hi-bytes = 0x00 (ASCII), die lo-bytes = die chars!
// Die space-Klasse: die chars 4, 8, 13, 18 → die lo-bytes an 9, 17, 27, 37
// Der a-Klasse: die chars 2, 6, 11 → die lo-bytes an 5, 13, 23
// Der t-Klasse: die chars 3, 9, 12, 17 → die lo-bytes an 7, 19, 25, 35

const LEN = 24; // chars
const hits = [];
for (let i = 0; i + LEN * 2 <= ss.length; i++) {
  // Der Check: die hi-bytes = 0x00 (ASCII-range)
  let allHi0 = true;
  for (let k = 0; k < LEN; k++) {
    if (ss[i + k * 2] !== 0x00) { allHi0 = false; break; }
  }
  if (!allHi0) continue;
  // Der space-Check: die lo-bytes an den char-Positionen 4, 8, 13, 18
  const sp = ss[i + 4 * 2 + 1];
  if (sp === 0) continue;
  if (ss[i + 8 * 2 + 1] !== sp || ss[i + 13 * 2 + 1] !== sp || ss[i + 18 * 2 + 1] !== sp) continue;
  // Der a-Check: die Positionen 2, 6, 11
  const a = ss[i + 2 * 2 + 1];
  if (a === 0 || a === sp) continue;
  if (ss[i + 6 * 2 + 1] !== a || ss[i + 11 * 2 + 1] !== a) continue;
  // Der t-Check: die Positionen 3, 9, 12, 17
  const t = ss[i + 3 * 2 + 1];
  if (t === 0 || t === sp || t === a) continue;
  if (ss[i + 9 * 2 + 1] !== t || ss[i + 12 * 2 + 1] !== t || ss[i + 17 * 2 + 1] !== t) continue;
  // Der h-Check: die Positionen 1, 10
  const h = ss[i + 1 * 2 + 1];
  if (h === 0 || h === sp || h === a || h === t) continue;
  if (ss[i + 10 * 2 + 1] !== h) continue;
  hits.push({ i, sp, a, t, h });
}
console.log('16-Bit-BE16 Treffer: ' + hits.length);
for (const h of hits.slice(0, 10)) {
  console.log('  @' + h.i + ' (0x' + h.i.toString(16) + ') sp=0x' + h.sp.toString(16) + ' a=0x' + h.a.toString(16) + ' t=0x' + h.t.toString(16) + ' h=0x' + h.h.toString(16));
  // Den Text anzeigen!
  let txt = '';
  for (let k = 0; k < LEN; k++) {
    const lo = ss[h.i + k * 2 + 1];
    txt += (lo >= 0x20 && lo < 0x7f) ? String.fromCharCode(lo) : '[' + lo.toString(16) + ']';
  }
  console.log('    TEXT: "' + txt + '"');
}

// Auch LE16 testen: [XX, 00]
const hitsLE = [];
for (let i = 0; i + LEN * 2 <= ss.length; i++) {
  let allHi0 = true;
  for (let k = 0; k < LEN; k++) {
    if (ss[i + k * 2 + 1] !== 0x00) { allHi0 = false; break; }
  }
  if (!allHi0) continue;
  const sp = ss[i + 4 * 2];
  if (sp === 0) continue;
  if (ss[i + 8 * 2] !== sp || ss[i + 13 * 2] !== sp || ss[i + 18 * 2] !== sp) continue;
  const a = ss[i + 2 * 2];
  if (a === 0 || a === sp) continue;
  if (ss[i + 6 * 2] !== a || ss[i + 11 * 2] !== a) continue;
  const t = ss[i + 3 * 2];
  if (t === 0 || t === sp || t === a) continue;
  if (ss[i + 9 * 2] !== t || ss[i + 12 * 2] !== t || ss[i + 17 * 2] !== t) continue;
  hitsLE.push({ i, sp, a, t });
}
console.log('16-Bit-LE16 Treffer: ' + hitsLE.length);
for (const h of hitsLE.slice(0, 10)) {
  console.log('  @' + h.i + ' (0x' + h.i.toString(16) + ') sp=0x' + h.sp.toString(16) + ' a=0x' + h.a.toString(16) + ' t=0x' + h.t.toString(16));
  let txt = '';
  for (let k = 0; k < LEN; k++) {
    const lo = ss[h.i + k * 2];
    txt += (lo >= 0x20 && lo < 0x7f) ? String.fromCharCode(lo) : '[' + lo.toString(16) + ']';
  }
  console.log('    TEXT: "' + txt + '"');
}
