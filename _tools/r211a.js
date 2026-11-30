// r211a.js — den gepatchten Stream mit den ALTEN (originalen) Baeumen dekodieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { loadDisc, makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const D = loadDisc();
const TR = makeFsm(fs.readFileSync('_work/testfont_track1.bin'));
// gepatchte Bank, aber ORIGINALES Programm-Image (alte Baeume)
const B = TR.readFile('D_SAVIOR/PROGRAM.507');
const kOld = makeCodec(D.program, B);      // D.program = EU-Original
const kNew = makeCodec(TR.readFile('D_SAVIOR/PROGRAM.004'), B);
const L = kNew.entries(B);
const idx = parseInt(process.argv[2] || '124', 10);
const e = L[idx];
console.log('Eintrag 507/' + idx + '  L=' + e.len + '  Offset=0x' + e.off.toString(16));
console.log('--- mit NEUEN Baeumen ---');
console.log(toText(kNew.decode(0x2B9000 + e.off, e.len * 8).out));
console.log('--- mit ALTEN Baeumen ---');
console.log(toText(kOld.decode(0x2B9000 + e.off, e.len * 8).out));
