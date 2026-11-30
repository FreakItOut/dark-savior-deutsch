// ssdiffbuf.js — Der Text-Puffer-Diff: die Line-Table (State-3) + der Diff-Layer
const fs = require('fs');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const WRAML = 0x248d1a + 0x110000;

// Die Line-Table @0x2B8D90 aus State-3
console.log('=== Die Line-Table (State-3) @0x2B8D90 ===');
const TBL = WRAML + 0xB8D90;
for (let k = 0; k < 12; k++) {
  const a = ssB[TBL + k * 8] | (ssB[TBL + k * 8 + 1] << 8);
  const b = ssB[TBL + k * 8 + 2] | (ssB[TBL + k * 8 + 3] << 8);
  const w = ssB[TBL + k * 8 + 4] | (ssB[TBL + k * 8 + 5] << 8);
  const off = ssB[TBL + k * 8 + 6] | (ssB[TBL + k * 8 + 7] << 8);
  console.log('  #' + k + ': ' + a + ', ' + b + ', w=0x' + w.toString(16) + ', off=0x' + off.toString(16));
}

// Der Diff-Layer des Puffers 0xD1A80-0xD2C00: die veraenderten Nibbles = '#'
console.log('\n=== Der Diff-Layer 0xD1A80-0xD2C00 (die veraenderten Nibbles, die 0x100-B-Zeilen) ===');
const START = 0xD1A80, LEN = 0x1180;
const layer = [];
for (let k = 0; k < LEN; k++) {
  const a = ssA[WRAML + START + k], b = ssB[WRAML + START + k];
  layer.push(
    (a >> 4) !== (b >> 4) ? '#' : ' ',
    (a & 0xF) !== (b & 0xF) ? '#' : ' '
  );
}
for (let row = 0; row * 320 < layer.length; row++) {
  console.log(String(row).padStart(2) + '| ' + layer.slice(row * 320, (row + 1) * 320).join(''));
}
