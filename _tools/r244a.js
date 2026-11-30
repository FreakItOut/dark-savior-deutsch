// r244a.js — RAM korrekt lesen: Decoder-Zustaende, Item-Tabelle, Textsuche
const R = require('./ram_ss5.js');
console.log('Bereich: RAM 0x' + R.BASE.toString(16) + '..0x' + (R.BASE + R.size).toString(16));

console.log('\n=== Suche 0x2B75DC (Baumtabelle)');
let hits = [];
for (let a = 0x200000; a < R.BASE + R.size - 4; a += 2) if (R.ram32(a) === 0x2B75DC) hits.push(a);
console.log('Treffer: ' + hits.length + '  ' + hits.slice(0, 10).map(a => '0x' + a.toString(16)).join(' '));

console.log('\n=== Suche 0x2BAFC4 (Bankkopf)');
hits = [];
for (let a = 0x200000; a < R.BASE + R.size - 4; a += 2) if (R.ram32(a) === 0x2BAFC4) hits.push(a);
console.log('Treffer: ' + hits.length + '  ' + hits.slice(0, 10).map(a => '0x' + a.toString(16)).join(' '));

console.log('\n=== RAM 0x2FB008');
console.log(R.dump(0x2FB008, 0x80));

console.log('\n=== ASCII-Text im RAM (Runs >= 12)');
const runs = [];
let cur = '', st = 0;
for (let a = 0x200000; a < R.BASE + R.size; a++) {
  const b = R.ram8(a);
  if (b >= 32 && b < 127) { if (!cur.length) st = a; cur += String.fromCharCode(b); }
  else { if (cur.length >= 12) runs.push([st, cur]); cur = ''; }
}
runs.sort((x, y) => y[1].length - x[1].length);
console.log('Runs: ' + runs.length);
for (const [a, s] of runs.slice(0, 20)) console.log('0x' + a.toString(16) + ' (' + s.length + '): ' + JSON.stringify(s.slice(0, 100)));
