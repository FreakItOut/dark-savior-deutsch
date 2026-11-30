// r341a.js — Diagnose: Eintrag mit unseren Baeumen vs. Original-Baeumen dekodieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');

const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));

const deP4 = DE.readFile('D_SAVIOR/PROGRAM.004');
const euP4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const de507 = DE.readFile('D_SAVIOR/PROGRAM.507');
const eu507 = EU.readFile('D_SAVIOR/PROGRAM.507');

// Baumtabelle vergleichen
let diffTab = 0;
for (let i = 0; i < 132 * 2; i++) if (deP4[0x255dc + i] !== euP4[0x255dc + i]) diffTab++;
console.log('Baumtabelle: ' + diffTab + ' Bytes unterschiedlich');

// Eintraege
const kDe = makeCodec(deP4, de507);
const listDe = kDe.entries(de507);
const kEu = makeCodec(euP4, eu507);
const listEu = kEu.entries(eu507);

for (const idx of [213, 212, 214]) {
  const e = listDe[idx];
  console.log('\n== Eintrag ' + idx + '  off=0x' + e.off.toString(16) + '  len=' + e.len);
  const withDe = toText(kDe.decode(0x2B9000 + e.off, e.len * 8).out);
  console.log('  mit DE-Baeumen: ' + JSON.stringify(withDe));
  try {
    const withEu = toText(kEu.decode(0x2B9000 + e.off, e.len * 8).out);
    console.log('  mit EU-Baeumen: ' + JSON.stringify(withEu));
  } catch (err) {
    console.log('  mit EU-Baeumen: Fehler ' + err.message);
  }
}
