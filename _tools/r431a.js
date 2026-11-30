// r431a.js — Welche Module sind in den Buch-States geladen?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const names = ['PROGRAM.495', 'PROGRAM.496', 'PROGRAM.505', 'PROGRAM.506', 'PROGRAM.507', 'PROGRAM.508', 'PROGRAM.509', 'PROGRAM.514', 'PROGRAM.515', 'PROGRAM.517', 'PROGRAM.003', 'PROGRAM.004', 'PROGRAM.002', 'PROGRAM.005'];
for (const tag of ['buch1', 'buch2']) {
  const wl = fs.readFileSync('_work/' + tag + '_wraml.bin');
  const wh = fs.readFileSync('_work/' + tag + '_wramh.bin');
  console.log('\n=== ' + tag);
  for (const n of names) {
    let d;
    try { d = F.readFile('D_SAVIOR/' + n); } catch (e) { continue; }
    // Proben aus mehreren Bereichen
    const probes = [];
    for (const frac of [0.1, 0.3, 0.5, 0.7, 0.9]) {
      const o = Math.floor(d.length * frac);
      if (o + 32 <= d.length) probes.push(o);
    }
    let hitL = 0, hitH = 0, at = -1;
    for (const o of probes) {
      const i = wl.indexOf(d.slice(o, o + 32));
      if (i >= 0) { hitL++; if (at < 0) at = i; }
      if (wh.indexOf(d.slice(o, o + 32)) >= 0) hitH++;
    }
    if (hitL >= 2 || hitH >= 2) console.log('  ' + n.padEnd(12) + ' WRAM-L ' + hitL + '/' + probes.length + (at >= 0 ? ' @0x' + (0x200000 + at).toString(16) : '') + '   WRAM-H ' + hitH + '/' + probes.length);
  }
  // ASCII-Text in WRAM-L
  for (const t of ['Rose', 'Bilan', 'Mysterious', 'Lavian']) {
    const i = wl.indexOf(Buffer.from(t, 'latin1'));
    if (i >= 0) console.log('  ASCII "' + t + '" @0x' + (0x200000 + i).toString(16));
  }
}
