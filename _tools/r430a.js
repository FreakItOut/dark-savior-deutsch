// r430a.js — Buch-States 006/007 auswerten: WRAM-H/WRAM-L extrahieren und vergleichen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p496 = F.readFile('D_SAVIOR/PROGRAM.496');

function extract(path, tag) {
  const ss = fs.readFileSync(path);
  // OTHR-Tag finden
  const i = ss.indexOf(Buffer.from('OTHR'));
  const start = i + 12; // Tag + 8 Bytes Kopf (wie bei fehler.yss: 0x248d0e + 12)
  console.log('\n=== ' + tag + '  OTHR-Tag @0x' + i.toString(16) + '  Daten ab 0x' + start.toString(16));
  const wh = Buffer.from(ss.slice(start + 0x10000, start + 0x110000));
  const wl = Buffer.from(ss.slice(start + 0x110000, start + 0x210000));
  const sw = (b) => { const o = Buffer.from(b); for (let k = 0; k + 1 < o.length; k += 2) { const t = o[k]; o[k] = o[k + 1]; o[k + 1] = t; } return o; };
  fs.writeFileSync('_work/' + tag + '_wramh.bin', wh);
  fs.writeFileSync('_work/' + tag + '_wramh_sw.bin', sw(wh));
  fs.writeFileSync('_work/' + tag + '_wraml.bin', wl);
  fs.writeFileSync('_work/' + tag + '_wraml_sw.bin', sw(wl));
  // Ist PROGRAM.496 geladen?
  for (const [n, b] of [['raw', wh], ['swapped', sw(wh)]]) {
    for (const o of [0, 0x1000, 0x2000]) {
      const k = b.indexOf(p496.slice(o, o + 32));
      console.log('  ' + n + ': P496@0x' + o.toString(16) + ': ' + (k >= 0 ? '0x' + k.toString(16) : '-'));
    }
  }
  // ASCII-Treffer
  for (const t of ['Rose', 'Bilan', 'Mysterious', 'DATA', 'item', 'lavian']) {
    const k = wh.indexOf(Buffer.from(t, 'latin1'));
    const k2 = sw(wh).indexOf(Buffer.from(t, 'latin1'));
    if (k >= 0 || k2 >= 0) console.log('  ASCII "' + t + '": raw ' + (k >= 0 ? '0x' + k.toString(16) : '-') + '  sw ' + (k2 >= 0 ? '0x' + k2.toString(16) : '-'));
  }
  return { wh, wl, start };
}
const a = extract('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_006.yss', 'buch1');
const b = extract('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_007.yss', 'buch2');
// Unterschiede zwischen den beiden States in WRAM-H
let diff = 0, first = -1, last = -1;
for (let k = 0; k < Math.min(a.wh.length, b.wh.length); k++) if (a.wh[k] !== b.wh[k]) { diff++; if (first < 0) first = k; last = k; }
console.log('\nWRAM-H Unterschiede 006 vs 007: ' + diff + ' B' + (first >= 0 ? '  (0x' + first.toString(16) + '..0x' + last.toString(16) + ')' : ''));
let diff2 = 0, f2 = -1, l2 = -1;
for (let k = 0; k < Math.min(a.wl.length, b.wl.length); k++) if (a.wl[k] !== b.wl[k]) { diff2++; if (f2 < 0) f2 = k; l2 = k; }
console.log('WRAM-L Unterschiede 006 vs 007: ' + diff2 + ' B' + (f2 >= 0 ? '  (0x' + f2.toString(16) + '..0x' + l2.toString(16) + ')' : ''));
