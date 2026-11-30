// ssfontview.js — Die 45 Tiles @V1+0xBAE0 als ASCII-Art
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const V1 = 0x107b96;

for (let t = 0; t < 45; t++) {
  const off = V1 + 0xbae0 + t * 32;
  const rows = [];
  for (let y = 0; y < 8; y++) {
    let row = '';
    for (let x = 0; x < 8; x++) {
      const b = ss[off + y * 4 + (x >> 1)];
      const nib = (x & 1) ? (b & 0xF) : (b >> 4);
      row += nib === 0 ? '.' : (nib < 8 ? 'x' : '#');
    }
    rows.push(row);
  }
  console.log('#' + t + ' (0x' + ((0xbae0 + t * 32) / 32).toString(16) + '): ' + rows.join(' | '));
}
