// ssdec507.js — Der 507-Bytecode-Decoder: die Zeichen-Streams + die Dialogsuche
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');

// Der Tokenizer: die Zeichen-Ops sammeln (die Bytes nach 20/01/41/40/80/81/11)
const OP1 = new Set([0x20, 0x01, 0x41, 0x40, 0x80, 0x81, 0x11, 0x00, 0x02, 0x03, 0x04, 0x05, 0x08, 0x09]);
const stream = [];
const pos = [];
for (let i = 0; i + 1 < E.length; i++) {
  const b = E[i], n = E[i + 1];
  if (OP1.has(b) && n <= 0x40) { stream.push(n); pos.push(i + 1); i++; }
}
console.log('Die Zeichen-Streams: ' + stream.length);

// Die drei Varianten: alle, nur 20/01/41, nur 20/41
const variants = [
  ['alle', stream, pos],
];
// Die Pattern-Suche
const typed = 'Though.....the rumor has it....that one of the team membe';
const L4 = 'responsible for the killing.';
const L3 = 'that one of the team members is';
function patSearch(line, st) {
  const n = line.length;
  const hits = [];
  for (let s = 0; s + n <= st.length; s++) {
    let ok = true;
    for (let i = 0; i < n && ok; i++) {
      for (let j = i + 1; j < n; j++) {
        if ((line[i] === line[j]) !== (st[s + i] === st[s + j])) { ok = false; break; }
      }
    }
    if (ok) hits.push(s);
  }
  return hits;
}
for (const [name, st, p] of variants) {
  console.log('\n=== ' + name + ' (' + st.length + ') ===');
  for (const [lname, line] of [['typed57', typed], ['L4', L4], ['L3', L3]]) {
    const h = patSearch(line, st);
    console.log(lname + ': ' + h.length + (h.length ? ' @stream' + h[0] + ' (file@0x' + p[h[0]].toString(16) + ')' : ''));
  }
}
// Der Stream-Anfang (die Codes)
console.log('\nStream-Anfang (96): ' + stream.slice(0, 96).map(v => v.toString(16).padStart(2, '0')).join(' '));
// Der Stream als Text mit Code→Buchstabe-Raten (0x20-0x5A?): einfach hex+ASCII
let txt = '';
for (const v of stream.slice(0, 300)) txt += (v >= 32 && v < 127) ? String.fromCharCode(v) : '.';
console.log('\nDer Stream als ASCII: ' + txt);
