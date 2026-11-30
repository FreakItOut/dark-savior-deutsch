// r706a.js - Budgetanalyse der Buch-Stringtabelle (Platz fuer deutsche Texte)
// Aufruf: node _tools/r706a.js [datei]
const fs = require('fs');
const BASE = 0x292000, S = 0x2B66B4 - BASE, E = 0x2B75C8 - BASE;
const file = process.argv[2] || '_work/PROGRAM004.bin';
const b = fs.readFileSync(file);

function ch(code) {
  const i = code - 0x21;
  if (i < 0 || i > 0x5D) return '?';
  if (i < 10) return String.fromCharCode(0x30 + i);
  if (i < 25) return String.fromCharCode(0x21 + i - 10);
  if (i < 32) return String.fromCharCode(0x3A + i - 25);
  return String.fromCharCode(0x21 + i);
}
function dec(pos) {
  const l = b[pos], n = Math.floor(l * 8 / 10);
  let bit = (pos + 1) * 8, cs = [];
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let k = 0; k < 10; k++) { v = (v << 1) | ((b[bit >> 3] >> (7 - (bit & 7))) & 1); bit++; }
    cs.push(v);
  }
  return { len: l, codes: cs };
}
const recs = [];
let pos = S;
while (pos < E) {
  const l = b[pos];
  if (!l) break;
  recs.push(dec(pos));
  pos += 1 + l;
}
const txt = r => r.codes.map(c => c === 0 ? '|' : c === 0x0f ? '~' : c < 0x21 ? '?' : ch(c)).join('');

const total = recs.reduce((a, r) => a + r.len + 1, 0);
console.log(`${file}: ${recs.length} Records, ${total}/${E - S} B belegt (${E - S - total} B frei)`);

let nam = 0, des = 0;
recs.forEach((r, i) => {
  const n = r.len + 1;
  if (i >= 0x4F && i <= 0x76) nam += n;
  else if (i > 0x76 && i <= 0x8D) des += n;
});
console.log(`  Namen  #79..#118 : ${nam} B`);
console.log(`  Beschr.#119..#141: ${des} B`);
console.log(`  Item-Teil gesamt : ${nam + des} B`);
console.log(`  Rest             : ${total - nam - des} B`);

console.log('\n# Kuerzbare Records (Debug-/Speichermenue-Text, im Buch unsichtbar):');
let sum = 0;
for (const i of [167, 168, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213]) {
  const r = recs[i];
  if (!r) continue;
  console.log(`  #${String(i).padStart(3)}  ${String(r.len + 1).padStart(3)} B  "${txt(r)}"`);
  sum += r.len + 1;
}
console.log(`  Summe: ${sum} B`);
