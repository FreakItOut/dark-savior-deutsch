// ssdifflayer.js — DER DIFF-LAYER: nur die veraenderten Nibbles = der Text!
const fs = require('fs');
const ss0 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const ss1 = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const WRAML = 0x248d1a + 0x110000;
const BASE = 0xD1B00;

// Die Region +0x600-0xE00: die veraenderten Nibbles = '#'
const N = 0x800;
const layer = [];
for (let off = 0x600; off < 0x600 + N; off++) {
  const b0 = ss0[WRAML + BASE + off], b1 = ss1[WRAML + BASE + off];
  layer.push(
    (b0 >> 4) !== (b1 >> 4) ? '#' : ' ',
    (b0 & 0xF) !== (b1 & 0xF) ? '#' : ' '
  );
}
// Das Render mit den verschiedenen Zeilenbreiten (in px)
for (const W of [312, 320, 256, 392]) {
  console.log('\n=== Die Zeilenbreite ' + W + ' px ===');
  for (let row = 0; row * W < layer.length; row++) {
    console.log(layer.slice(row * W, (row + 1) * W).join(''));
  }
}
