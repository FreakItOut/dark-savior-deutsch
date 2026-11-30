// r725a.js — menu.yss auswerten: WRAM-H/L extrahieren, PROGRAM.506 suchen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
const i = ss.indexOf(Buffer.from('OTHR'));
const start = i + 12;
console.log('OTHR @0x' + i.toString(16) + ', Daten ab 0x' + start.toString(16));
const wh = Buffer.from(ss.slice(start + 0x10000, start + 0x110000));
const wl = Buffer.from(ss.slice(start + 0x110000, start + 0x210000));
const sw = (b) => { const o = Buffer.from(b); for (let k = 0; k + 1 < o.length; k += 2) { const t = o[k]; o[k] = o[k + 1]; o[k + 1] = t; } return o; };
fs.writeFileSync('_work/menu_wramh.bin', wh);
fs.writeFileSync('_work/menu_wramh_sw.bin', sw(wh));
fs.writeFileSync('_work/menu_wraml.bin', wl);
fs.writeFileSync('_work/menu_wraml_sw.bin', sw(wl));
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p506 = fs.readFileSync('_work/PROGRAM506.bin');
for (const [tag, b] of [['H', wh], ['H-sw', sw(wh)], ['L', wl], ['L-sw', sw(wl)]]) {
  const k = b.indexOf(p506.slice(0x100, 0x140));
  console.log('PROGRAM.506 @0x100 in WRAM-' + tag + ': ' + (k >= 0 ? '0x' + k.toString(16) : '-'));
}
