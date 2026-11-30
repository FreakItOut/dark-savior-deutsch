// r346a.js — im Fehler-RAM nach dem dekodierten Text suchen
const fs = require('fs');
const ram = fs.readFileSync('_work/fehler_ram.bin');
function findAscii(s) {
  const n = Buffer.from(s, 'latin1');
  const out = [];
  let i = -1;
  while ((i = ram.indexOf(n, i + 1)) >= 0) out.push('0x' + (0x200000 + i).toString(16));
  return out;
}
for (const t of ['Komm langsam', 'Du!', 'Bewegungen', 'wielangs', 'Smm g be', 'komm Er wu', 'langsam']) {
  const h = findAscii(t);
  console.log(JSON.stringify(t) + ': ' + (h.slice(0, 6).join(', ') || '-') + (h.length > 6 ? ' (+' + (h.length - 6) + ')' : ''));
}
// Hexdump um einen Treffer
const hit = ram.indexOf(Buffer.from('Komm langsam', 'latin1'));
if (hit >= 0) {
  console.log('\nUmgebung von "Komm langsam":');
  for (let p = hit - 64; p < hit + 160; p += 16) {
    let h = '', s = '';
    for (let k = 0; k < 16; k++) { const v = ram[p + k]; h += (v === undefined ? '??' : v.toString(16).padStart(2, '0')) + ' '; s += v >= 32 && v < 127 ? String.fromCharCode(v) : '.'; }
    console.log('  RAM 0x' + (0x200000 + p).toString(16) + '  ' + h + ' ' + s);
  }
}
