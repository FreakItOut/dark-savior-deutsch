// r216a.js — Diag-Track pruefen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const TR = makeFsm(fs.readFileSync('_work/diag_track1.bin'));
const P4 = TR.readFile('D_SAVIOR/PROGRAM.004');
console.log('Terminator-Wort @0x256E4: 0x' + P4.readUInt16BE(0x256E4).toString(16));
const B = TR.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
const L = k.entries(B);
let ok = 0;
for (const e of L) if (toText(k.decode(0x2B9000 + e.off, e.len * 8).out) === 'Test{83}') ok++;
console.log('Diag 507: ' + ok + '/' + L.length + ' Eintraege = Test');
