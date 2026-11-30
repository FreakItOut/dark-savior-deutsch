// scan_text.js – Sucht nach Text-Fragmenten in Tracks (latin1) und zeigt Kontext.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');

const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const deFsm = makeFsm(deBin), frFsm = makeFsm(frBin);

// Test 1: Track 1 vollständig (Sektor-Nutzlast) nach ASCII-Text durchsuchen, mindestens "V" + 5 Zeichen
function scanWhole(bin, label) {
  console.log(`\n=== Ganzer Track: ${label} ===`);
  const words = ['the ', 'The ', 'you ', 'You ', 'what', 'What', 'Dans ', 'dans ', 'vous', 'Vous', 'C\u2019est', 'C\'est', 'FRANC', 'franc', 'Save', 'LOAD', 'GAME OVER'];
  const PAY = 2352, DATAOFF = 16;
  let found = {};
  for (let w of words) found[w] = 0;
  const hits = [];
  for (let lba = 0; lba < bin.length / PAY; lba++) {
    const data = bin.slice(lba * PAY + DATAOFF, (lba + 1) * PAY);
    for (const w of words) {
      let idx = 0;
      while ((idx = data.indexOf(w, idx)) !== -1) {
        found[w]++;
        if (hits.length < 60 && lba > 100) hits.push({ w, lba, off: idx, ctx: data.slice(Math.max(0, idx - 20), idx + 40).toString('latin1').replace(/[^\x20-\x7e\n]/g, '·') });
        idx += w.length;
      }
    }
  }
  console.log('Wortvorkommen im ganzen Track 1:', found);
  hits.slice(0, 30).forEach(h => console.log(`  LBA ${h.lba} (off ${h.lba * PAY + h.off}) : ${JSON.stringify(h.ctx)}`));
}
scanWhole(deBin, 'DE Original');
scanWhole(frBin, 'FR gepatcht');

// Test 2: PROGRAM-Dateien einzeln durchsuchen
const files = ['PROGRAM.400', 'PROGRAM.125', 'PROGRAM.210'];
for (const prog of files) {
  const a = deFsm.readFile('D_SAVIOR/' + prog);
  const b = frFsm.readFile('D_SAVIOR/' + prog);
  console.log(`\n=== ${prog}: Suche "the " / "Vous" ===`);
  for (const [label, buf] of [['DE', a], ['FR', b]]) {
    let cnt = 0;
    for (const w of ['the ', 'You ', 'Vous', 'Dans', 'will ', 'der ', 'und ']) {
      let idx = 0;
      while ((idx = buf.indexOf(w, idx)) !== -1) {
        if (cnt < 12) console.log(`  [${label}] ${w} @${idx}: ${JSON.stringify(buf.slice(Math.max(0, idx - 24), idx + 44).toString('latin1').replace(/[^\x20-\x7e]/g, '·'))}`);
        cnt++;
        idx += w.length;
      }
    }
    console.log(`  [${label}] Treffer gesamt ${cnt}`);
  }
}
