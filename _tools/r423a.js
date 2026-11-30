// r423a.js — WRAM-H (0x06000000) aus dem Save State extrahieren und pruefen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/fehler.yss');
const OTHR = 0x248d1a;          // Nutzdaten des OTHR-Blocks
const WH = OTHR + 0x10000;      // WRAM-H
const raw = Buffer.from(ss.slice(WH, WH + 0x100000));
console.log('WRAM-H roh: 0x' + raw.length.toString(16));
// 16-Bit-Swap wie in wramh.bin
const sw = Buffer.from(raw);
for (let i = 0; i + 1 < sw.length; i += 2) { const t = sw[i]; sw[i] = sw[i + 1]; sw[i + 1] = t; }
fs.writeFileSync('_work/fehler_wramh_swapped.bin', sw);
fs.writeFileSync('_work/fehler_wramh_raw.bin', raw);
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p496 = F.readFile('D_SAVIOR/PROGRAM.496');
for (const [tag, buf] of [['raw', raw], ['swapped', sw]]) {
  for (const o of [0x0, 0x1000, 0x20000, 0x2ae90]) {
    const i = buf.indexOf(p496.slice(o, o + 32));
    console.log(tag + ': P496@0x' + o.toString(16) + ': ' + (i >= 0 ? '0x' + i.toString(16) : '-'));
  }
}
// Nullanteil und ASCII-Treffer
let z = 0;
for (const b of raw) if (b === 0) z++;
console.log('Nullanteil WRAM-H: ' + (100 * z / raw.length).toFixed(1) + '%');
for (const t of ['Rose', 'Bilan', 'DATA', 'Mysterious', 'Jasmin']) {
  const i = raw.indexOf(Buffer.from(t, 'latin1'));
  console.log('ASCII "' + t + '": ' + (i >= 0 ? '0x' + i.toString(16) : '-'));
}
