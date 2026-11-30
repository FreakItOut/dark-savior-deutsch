// r167b.js — Die beiden meistreferenzierten Datenbereiche ansehen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
function dump(label, s, n) {
  console.log('=== ' + label + ' 0x' + s.toString(16) + ' (+0x' + n.toString(16) + ') ===');
  for (let o = s; o < s + n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16; k++) { h += p4[k].toString(16).padStart(2, '0') + ' '; const c = p4[k]; a += (c >= 32 && c < 127) ? String.fromCharCode(c) : '.'; }
    console.log('  0x' + o.toString(16) + ': ' + h + ' ' + a);
  }
}
dump('Bereich A (100 Zeiger)', 0x15000, 0x100);
dump('Bereich B (92 Zeiger)', 0x26000, 0x100);
// u16-Statistik: sind das kleine Indizes?
for (const s of [0x15000, 0x26000]) {
  const h = new Map();
  for (let o = s; o < s + 0x400; o += 2) { const v = p4.readUInt16BE(o); h.set(v, (h.get(v) || 0) + 1); }
  const top = [...h].sort((a, b) => b[1] - a[1]).slice(0, 10);
  let maxv = 0; for (const k of h.keys()) if (k > maxv) maxv = k;
  console.log('  0x' + s.toString(16) + ': ' + h.size + ' verschiedene u16, max=0x' + maxv.toString(16) + ', top: ' + top.map(([k, v]) => '0x' + k.toString(16) + 'x' + v).join(' '));
}
