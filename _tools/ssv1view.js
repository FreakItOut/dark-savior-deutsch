// ssv1view.js — Die laengsten Ramp-Runs im V1 als ASCII-Art
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const V1 = 0x107b96;

function showRun(start, count, label) {
  console.log('\n=== ' + label + ' @V1+0x' + start.toString(16) + ' (' + count + ' Tiles) ===');
  for (let g = 0; g < count; g++) {
    const off = V1 + start + g * 32;
    const rows = [];
    for (let y = 0; y < 8; y++) {
      let row = '';
      for (let x = 0; x < 8; x++) {
        const b = ss[off + y * 4 + (x >> 1)];
        const nib = (x & 1) ? (b & 0xF) : (b >> 4);
        row += nib === 0 ? '#' : (nib <= 2 ? '+' : (nib <= 5 ? '-' : '.'));
      }
      rows.push(row);
    }
    console.log('#' + g + ': ' + rows.join(' | '));
  }
}
showRun(0x632e0, 31, 'Der Run A');
