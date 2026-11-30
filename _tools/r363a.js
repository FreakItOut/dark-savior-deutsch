// r363a.js — Stage-Datei-Text: FR-Bereiche mit FR-Baeumen dekodieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const euP4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const frP4 = fs.readFileSync('_work/fr_PROGRAM004.bin');
for (const name of ['D_SAVIOR/PROGRAM.011', 'D_SAVIOR/PROGRAM.056', 'D_SAVIOR/PROGRAM.069']) {
  const a = EU.readFile(name), b = FR.readFile(name);
  // Bereich mit den meisten Unterschieden (Fenster 4 KB)
  let best = 0, bestOff = 0;
  for (let o = 0; o + 4096 < a.length; o += 4096) {
    let d = 0;
    for (let i = 0; i < 4096; i++) if (a[o + i] !== b[o + i]) d++;
    if (d > best) { best = d; bestOff = o; }
  }
  console.log('\n=== ' + name + '  Fenster 0x' + bestOff.toString(16) + ' mit ' + best + '/4096 Aenderungen');
  const kEu = makeCodec(euP4, a);
  const kFr = makeCodec(frP4, b);
  const sample = (k, buf, tag) => {
    console.log(' -- ' + tag);
    for (let o = bestOff; o < bestOff + 512; o += 4) {
      let t;
      try { t = toText(k.decode(0x2B9000 + o, 400).out); } catch (e) { continue; }
      const cut = t.indexOf('{83}');
      const s = cut >= 0 ? t.slice(0, cut) : '';
      if (s.length < 30) continue;
      const ok = (s.match(/[A-Za-z0-9 .,'!?\-:;\n]/g) || []).length / s.length;
      if (ok > 0.97) console.log('    0x' + o.toString(16) + ': ' + JSON.stringify(s.slice(0, 90)));
    }
  };
  sample(kEu, a, 'EU-Baeume auf EU-Daten');
  sample(kFr, b, 'FR-Baeume auf FR-Daten');
  sample(kFr, a, 'FR-Baeume auf EU-Daten (Test)');
}
