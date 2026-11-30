// r239e.js — Arbeitsspeicher im OTHR-Block lokalisieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const ram = fs.readFileSync('_work/ss5_othr.bin');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const boot = EU.readFile('0BOOT.BIN');
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
function probe(tag, buf, offs) {
  for (const o of offs) {
    if (o + 32 > buf.length) continue;
    const i = ram.indexOf(buf.slice(o, o + 32));
    if (i >= 0) console.log(tag + '@0x' + o.toString(16) + ' -> OTHR 0x' + i.toString(16));
  }
}
probe('0BOOT', boot, [0, 0x1000, 0x4000, 0x8000, 0x10000, 0x20000, 0x40000, 0x60000]);
probe('P004', p4, [0, 0x1000, 0x8000, 0x20000, 0x30000, 0x3e000]);
// Wo endet der Backup-Bereich (Muster "BackUpRam Format" = ff 42 ff 61 ...)?
const pat = Buffer.from('ff42ff61ff63ff6b', 'hex');
let last = -1, i = -1, n = 0;
while ((i = ram.indexOf(pat, i + 1)) >= 0) { n++; last = i; if (n > 4000) break; }
console.log('"BackUpRam Format"-Treffer: ' + n + ', letzter bei 0x' + last.toString(16));
// Entropie je 64K
for (let p = 0; p < ram.length; p += 0x10000) {
  const h = new Array(256).fill(0);
  const end = Math.min(p + 0x10000, ram.length);
  for (let k = p; k < end; k++) h[ram[k]]++;
  let ent = 0;
  for (const c of h) if (c) { const q = c / (end - p); ent -= q * Math.log2(q); }
  console.log('0x' + p.toString(16).padStart(6, '0') + '  Entropie ' + ent.toFixed(2) + '  erste Bytes ' + [...ram.slice(p, p + 8)].map(x => x.toString(16).padStart(2, '0')).join(' '));
}
