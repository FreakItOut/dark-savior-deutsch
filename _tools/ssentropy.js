// ssentropy.js — Die Save-State-Entropie-Analyse: die unkomprimierten Regionen finden!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
console.log('Save-State: ' + ss.length + ' B');
// Der Kopf
let head = '';
for (let k = 0; k < 32; k++) head += ss[k].toString(16).padStart(2, '0') + ' ';
console.log('Kopf: ' + head);
let ascii = '';
for (let k = 0; k < 32; k++) { const c = ss[k]; ascii += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.'; }
console.log('ASCII: ' + ascii);

// Die Entropie-Analyse in 4-kB-Fenstern
const WIN = 4096;
const results = [];
for (let off = 0; off + WIN <= ss.length; off += WIN) {
  const h = new Array(256).fill(0);
  for (let k = off; k < off + WIN; k++) h[ss[k]]++;
  let e = 0;
  for (const c of h) if (c) { const p = c / WIN; e -= p * Math.log2(p); }
  // Auch: der Null-Anteil (die strukturierten Daten = viele Nullen!)
  let zeros = 0;
  for (let k = off; k < off + WIN; k++) if (ss[k] === 0) zeros++;
  results.push({ off, e, zeros: zeros / WIN });
}
console.log('\nEntropie-Karte (die Farb-Codes: LOW=<4 | MID=4-6.5 | HIGH=>6.5):');
for (const r of results) {
  const tag = r.e < 4 ? 'LOW' : r.e < 6.5 ? 'MID' : 'HI ';
  const mb = (r.off / 1024 / 1024).toFixed(2);
  console.log('  @' + r.off.toString().padStart(8) + ' (' + mb + ' MB) H=' + r.e.toFixed(2) + ' zero=' + (r.zeros * 100).toFixed(0) + '% ' + tag);
}
// Die LOW-Entropie-Regionen = die Kandidaten für die dekomprimierten Texte!
console.log('\n=== DIE LOW-ENTROPIE-REGIONEN (die unkomprimierten Daten!): ===');
let inLow = false, lowStart = 0;
for (let i = 0; i < results.length; i++) {
  const isLow = results[i].e < 4.5;
  if (isLow && !inLow) { lowStart = results[i].off; inLow = true; }
  else if (!isLow && inLow) {
    const len = results[i].off - lowStart;
    if (len >= 2048) console.log('  @' + lowStart + '..' + results[i].off + ' (' + len + ' B = ' + (len / 1024).toFixed(1) + ' kB)');
    inLow = false;
  }
}
if (inLow) console.log('  @' + lowStart + '..EOF');
