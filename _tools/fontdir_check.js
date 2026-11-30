// fontdir_check.js — 0FONT-Header-Magie an @134016/@134000-UA + stride-4 alternative tile rendering
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discs = { EU: 'Original_CD/Dark Savior (Europe) (Track 1).bin', FR: '_work/fr_track1.bin', JP: 'Original_CD_JP/Dark Savior (Japan) (Track 1).bin' };
const tuy = {};
for (const [t, p] of Object.entries(discs)) tuy[t] = makeFsm(fs.readFileSync(p));

// 1) Suche Magie ff ff ff 11 im Bereich 130000..140000 von 011/056/381 EU+JP+FR
for (const [tag, fsm] of Object.entries(tuy)) {
  for (const fn of ['D_SAVIOR/PROGRAM.011', 'D_SAVIOR/PROGRAM.056', 'D_SAVIOR/PROGRAM.381']) {
    const b = fsm.readFile(fn);
    const hits = [];
    for (let i = 130000; i < Math.min(142000, b.length - 4); i++) {
      if (b[i] === 0xff && b[i+1] === 0xff && b[i+2] === 0xff && b[i+3] === 0x11) hits.push(i);
    }
    if (hits.length) console.log(tag + ' ' + fn + ' magic @ ' + hits.join(','));
  }
}
// 2) Direkte Header-Bytes an den Kandidaten-Zonen im Umkreis von 133990..134080 (EA/JP/FR für 011)
console.log('\n-- Hex @133984..134096 je Disc/File:');
for (const [tag, fsm] of Object.entries(tuy)) {
  for (const fn of ['D_SAVIOR/PROGRAM.011']) {
    const b = fsm.readFile(fn);
    let s = [];
    for (let o = 133984; o < 134096; o += 16) s.push(o + ': ' + Array.from({length:16}, (_,k) => b[o+k].toString(16).padStart(2,'0')).join(' '));
    console.log(tag + ' ' + fn + '\n   ' + s.join('\n   '));
  }
}
// 3) stride-4 Tiles: alternative Anordnung — Tile je Zeile 8x8, Anordnung [t0..t3]: horiz/vert alternierend
const b = (tuy.FR.readFile('D_SAVIOR/PROGRAM.011'));
const nibChar = v => v===0?' ':v<=4?'#':v<=8?'+':'.';
console.log('\n-- FR.011 Tiles @134016 (8x8 roh, 8 Tiles pro Zeile):');
for (let base = 0; base < 4; base++) {
  for (let y = 0; y < 8; y++) {
    let l = '';
    for (let t = 0; t < 8; t++) {
      const off = 134016 + (base * 8 + t) * 32 + y * 4;
      const v0=b[off],v1=b[off+1],v2=b[off+2],v3=b[off+3];
      l += nibChar(v0>>4)+nibChar(v0&15)+nibChar(v1>>4)+nibChar(v1&15)+nibChar(v2>>4)+nibChar(v2&15)+nibChar(v3>>4)+nibChar(v3&15);
    }
    console.log(l);
  }
  console.log('====');
}
