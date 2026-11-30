// r443a.js — VDP2-Block extrahieren und nach Buch-Font-Glyphen suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p514 = F.readFile('D_SAVIOR/PROGRAM.514');
const p515 = F.readFile('D_SAVIOR/PROGRAM.515');
for (const tag of ['buch1', 'buch2']) {
  const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_00' + (tag === 'buch1' ? '6' : '7') + '.yss');
  const i = ss.indexOf(Buffer.from('VDP2'));
  console.log('\n=== ' + tag + ' VDP2-Tag @0x' + i.toString(16));
  // Blockdaten: nach Tag + 8 Bytes Kopf? Wir probieren mehrere Startpunkte
  for (const delta of [4, 8, 12, 16]) {
    const start = i + delta;
    const chunk = ss.slice(start, start + 0x80000);
    // Muster aus 514/515 suchen
    let hits = 0;
    for (let o = 0; o + 32 <= p514.length; o += 1024) {
      if (chunk.indexOf(p514.slice(o, o + 32)) >= 0) hits++;
    }
    let hits515 = 0;
    for (let o = 0; o + 32 <= p515.length; o += 1024) {
      if (chunk.indexOf(p515.slice(o, o + 32)) >= 0) hits515++;
    }
    console.log('  delta ' + delta + ': 514-Treffer ' + hits + ', 515-Treffer ' + hits515);
  }
}
