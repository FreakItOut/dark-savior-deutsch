// r225a.js — Statistik 514/515 (Text? 6-Bit? Grafik?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
for (const [tag, F] of [['EU', EU], ['FR', FR]]) {
  for (const f of ['514', '515']) {
    const d = F.readFile('D_SAVIOR/PROGRAM.' + f);
    const h = new Array(256).fill(0);
    for (const b of d) h[b]++;
    let ent = 0;
    for (const n of h) if (n) { const p = n / d.length; ent -= p * Math.log2(p); }
    const top = h.map((n, i) => [i, n]).sort((a, b) => b[1] - a[1]).slice(0, 10)
      .map(([i, n]) => '0x' + i.toString(16).padStart(2, '0') + ':' + n).join(' ');
    const lower = [...d].filter(b => b < 0x40).length;
    console.log(tag + ' ' + f + ': ' + d.length + ' B  Entropie=' + ent.toFixed(2) + '  Anteil<0x40=' + (100 * lower / d.length).toFixed(1) + '%');
    console.log('   Top: ' + top);
    // 16-Bit-Werte am Anfang
    const w = [];
    for (let i = 0; i < 32; i += 2) w.push(d.readUInt16BE(i).toString(16));
    console.log('   u16BE[0..15]: ' + w.join(' '));
  }
}
