// sssrcascan.js — Die SRCA=0xA2A8-Suche ohne Alignment (die Text-Sprite-Commands!)
const fs = require('fs');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const V1 = 0x107b96;
const V1LEN = 0xC0034;

// Die Suche nach [A2 A8] (die SRCA-Bytes) in beiden States
for (const [label, ss] of [['B', ssB], ['A', ssA]]) {
  const hits = [];
  for (let i = 0; i + 2 <= V1LEN; i++) {
    if (ss[V1 + i] === 0xA2 && ss[V1 + i + 1] === 0xA8) hits.push(i);
  }
  console.log('[' + label + '] Die SRCA=0xA2A8-Hits: ' + hits.length);
  // Die Hits pruefen: das Umfeld = ein Command? (der SIZE > 0, der PMOD plausibel)
  let shown = 0;
  for (const h of hits) {
    // Moegliche Command-Starts: h-6 (die SRCA @+6)
    for (const delta of [-6]) {
      const cmd = h + delta;
      if (cmd < 0 || cmd + 32 > V1LEN) continue;
      const ctrl = (ss[V1 + cmd] << 8) | ss[V1 + cmd + 1];
      const pmod = (ss[V1 + cmd + 4] << 8) | ss[V1 + cmd + 5];
      const size = (ss[V1 + cmd + 8] << 8) | ss[V1 + cmd + 9];
      const xa = ((ss[V1 + cmd + 12] << 8) | ss[V1 + cmd + 13]) << 16 >> 16;
      const ya = ((ss[V1 + cmd + 14] << 8) | ss[V1 + cmd + 15]) << 16 >> 16;
      const type = (ctrl >> 12) & 0xF;
      if (type <= 2 && size > 0 && Math.abs(xa) < 1000 && Math.abs(ya) < 1000) {
        console.log('  [' + label + '] CMD @0x' + cmd.toString(16) + ' type=' + type + ' PMOD=0x' + pmod.toString(16) + ' SRCA=0xA2A8 SIZE=0x' + size.toString(16) + ' X=' + xa + ' Y=' + ya);
        if (++shown >= 12) break;
      }
    }
    if (shown >= 12) break;
  }
}
