// ss0f.js — Die Save-State-Suche nach den [0f][XX]-Glyph-Paar-Läufen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
console.log('Save-State: ' + ss.length + ' B');

// Suche die Runs wo jeder gerade Byte = 0x0f (die Glyph-Page!)
// Mindest-Länge = 8 Paare (16 Bytes) = ein Dialog-Text-Fragment!
let runs = [];
let st = -1;
for (let i = 0; i < ss.length; i += 2) {
  if (ss[i] === 0x0f) {
    if (st < 0) st = i;
  } else {
    if (st >= 0 && (i - st) / 2 >= 8) runs.push({ st, n: (i - st) / 2 });
    st = -1;
  }
}
console.log('0f-Paar-Runs (>= 8): ' + runs.length);
for (const r of runs.slice(0, 30)) {
  // Die los extrahieren = die Glyph-Codes
  const los = [];
  for (let k = 0; k < r.n; k++) los.push(ss[r.st + k * 2 + 1]);
  const hex = los.map(v => v.toString(16).padStart(2, '0')).join(' ');
  console.log('  @0x' + r.st.toString(16) + ' n=' + r.n + ' los: ' + hex);
}
console.log('...');

// Auch: die [XX][0f] Reihenfolge (page nach lo)
let runs2 = [];
st = -1;
for (let i = 0; i < ss.length - 1; i += 2) {
  if (ss[i + 1] === 0x0f) {
    if (st < 0) st = i;
  } else {
    if (st >= 0 && (i + 2 - st) / 2 >= 8) runs2.push({ st, n: (i + 2 - st) / 2 });
    st = -1;
  }
}
console.log('\n[XX][0f]-Runs (>= 8): ' + runs2.length);
for (const r of runs2.slice(0, 10)) {
  const los = [];
  for (let k = 0; k < r.n; k++) los.push(ss[r.st + k * 2]);
  console.log('  @0x' + r.st.toString(16) + ' n=' + r.n + ' los: ' + los.map(v => v.toString(16).padStart(2, '0')).join(' '));
}
