// r242a.js — alle Text-Runs im RAM finden
const fs = require('fs');
const othr = fs.readFileSync('_work/ss5_othr.bin');
function ram8(addr) { const off = (addr - 0x0F0000) >>> 0; if (off + 1 >= othr.length) return -1; return othr[off + (addr & 1 ? 0 : 1)]; }
const runs = [];
let cur = '', start = 0;
for (let a = 0x200000; a < 0x200000 + 0x300000; a++) {
  const b = ram8(a);
  if (b >= 32 && b < 127) { if (!cur.length) start = a; cur += String.fromCharCode(b); }
  else { if (cur.length >= 10) runs.push([start, cur]); cur = ''; }
}
runs.sort((x, y) => y[1].length - x[1].length);
console.log('Runs >=10: ' + runs.length);
for (const [a, s] of runs.slice(0, 40)) console.log('0x' + a.toString(16) + ' (' + s.length + '): ' + JSON.stringify(s.slice(0, 90)));
