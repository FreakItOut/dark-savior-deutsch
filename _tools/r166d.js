// r166d.js — program.004 eigener "Bank" @0x2CC: liegen dort die 132 Kontexte?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');

function vis(s, n) {
  for (let o = s; o < s + n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16; k++) { h += p4[k].toString(16).padStart(2, '0') + ' '; const c = p4[k]; a += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.'; }
    console.log('  0x' + o.toString(16) + ': ' + h + ' ' + a);
  }
}
console.log('=== program.004 @0x2A0-0x340 ===');
vis(0x2A0, 0xA0);

const bank = 0x2CC;
console.log('');
console.log('u16 @0x' + bank.toString(16) + ' = 0x' + p4.readUInt16BE(bank).toString(16) + ' (' + p4.readUInt16BE(bank) + ')');
console.log('u32 @0x' + bank.toString(16) + ' = 0x' + p4.readUInt32BE(bank).toString(16));
// Falls Tabellengroesse: Gruppen lesen
const t = p4.readUInt16BE(bank);
if (t > 2 && t < 0x400 && (t - 2) % 2 === 0) {
  console.log('  -> als Gruppentabelle: ' + ((t - 2) / 2) + ' Gruppen');
  const g = [];
  for (let i = 0; i < (t - 2) / 2; i++) g.push(p4.readUInt16BE(bank + 2 + i * 2));
  console.log('  Werte: ' + g.map(x => '0x' + x.toString(16)).join(' '));
}
// Walker ab bank+t
const start = bank + t;
console.log('');
console.log('Eintrags-Walk ab 0x' + start.toString(16) + ':');
let o = start, n = 0;
while (n < 300) {
  const L = p4[o];
  if (o + 1 + L > p4.length) { console.log('  Abbruch @0x' + o.toString(16) + ' L=' + L); break; }
  if (n < 20) console.log('  #' + n + ' @0x' + o.toString(16) + ' L=' + L + '  ' + p4.slice(o + 1, o + 1 + Math.min(L, 12)).toString('hex'));
  o += 1 + L; n++;
}
console.log('  nach ' + n + ' Eintraegen @0x' + o.toString(16));

// 132 Eintraege x 4 Byte als Kontexttabelle?
console.log('');
console.log('=== 132 x 4 Byte ab 0x2CC ===');
for (let i = 0; i < 12; i++) {
  const oo = bank + i * 4;
  console.log('  [' + i + '] @0x' + oo.toString(16) + ': ' + p4.readUInt32BE(oo).toString(16).padStart(8, '0') + '  (u16: ' + p4.readUInt16BE(oo).toString(16) + '/' + p4.readUInt16BE(oo + 2).toString(16) + ')');
}
