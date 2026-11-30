// findptr.js – Sucht in einer Datei nach 32-Bit-Zeigerwerten (BE/LE) auf clutch Adressen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const bin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const fsx = makeFsm(bin);
const prog = process.argv[2];
const data = fsx.readFile(prog === '0BOOT.BIN' ? '0BOOT.BIN' : 'D_SAVIOR/' + prog);
const base = parseInt(process.argv[3] || '0x6004000', 16) | 0;
const addrs = process.argv.slice(4).map(x => parseInt(x, 16) | 0);
for (const a of addrs) {
  const wantBE = Buffer.from([ (a>>>24)&0xff, (a>>>16)&0xff, (a>>>8)&0xff, a&0xff ]);
  const hits = [];
  let idx = 0;
  while ((idx = data.indexOf(wantBE, idx)) !== -1) { hits.push({ off: idx, kind: 'BE', val: (data.readUInt32BE(idx)).toString(16) }); idx += 1; }
  const wantLE = Buffer.from([ a&0xff, (a>>>8)&0xff, (a>>>16)&0xff, (a>>>24)&0xff ]);
  idx = 0;
  while ((idx = data.indexOf(wantLE, idx)) !== -1) { hits.push({ off: idx, kind: 'LE', val: (data.readUInt32LE(idx)).toString(16) }); idx += 1; }
  console.log(`Adresse 0x${a.toString(16)} (${(a - base + 0).toString(16)} = base+${a - base}):`, hits.length, 'Treffer');
  hits.slice(0, 30).forEach(h => console.log(`   off 0x${h.off.toString(16)} (${h.off})  ${h.kind} 0x${h.val}`));
}
