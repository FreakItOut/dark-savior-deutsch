// sscmdscan.js — Die Text-Sprite-Commands finden: SRCA = 0xA2A8-0xA4D0
const fs = require('fs');
const ssA = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const ssB = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const V1 = 0x107b96;

// Der Scan: alle 32-B-Positionen im V1-Block mit dem SRCA im Text-Bereich
console.log('=== Die Commands mit SRCA = 0xA200-0xA500 (die Text-Texturen) ===');
const cmds = [];
for (let addr = 0; addr + 32 <= 0x80000; addr += 32) {
  for (const [label, ss] of [['B', ssB], ['A', ssA]]) {
    const srca = (ss[V1 + addr + 6] << 8) | ss[V1 + addr + 7];
    if (srca >= 0xA200 && srca <= 0xA500) {
      const ctrl = (ss[V1 + addr] << 8) | ss[V1 + addr + 1];
      const size = (ss[V1 + addr + 8] << 8) | ss[V1 + addr + 9];
      const xa = ((ss[V1 + addr + 12] << 8) | ss[V1 + addr + 13]) << 16 >> 16;
      const ya = ((ss[V1 + addr + 14] << 8) | ss[V1 + addr + 15]) << 16 >> 16;
      cmds.push({ label, addr, ctrl, srca, size, xa, ya });
    }
  }
}
console.log('Die Commands: ' + cmds.length);
for (const c of cmds.slice(0, 60)) {
  console.log('  [' + c.label + '] @0x' + c.addr.toString(16) + ' CTRL=' + c.ctrl.toString(16) + ' SRCA=0x' + c.srca.toString(16) + ' SIZE=0x' + c.size.toString(16) + ' X=' + c.xa + ' Y=' + c.ya);
}
