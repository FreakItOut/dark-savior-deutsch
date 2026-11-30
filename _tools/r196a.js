// r196a.js — Platzverhaeltnisse: EU vs FR Dialogbereich
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FRD = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const EUP4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const FRP4 = FRD.readFile('D_SAVIOR/PROGRAM.004');
for (const f of ['507', '508', '509', '517']) {
  for (const [tag, FS, P4] of [['EU', EU, EUP4], ['FR', FRD, FRP4]]) {
    const B = FS.readFile('D_SAVIOR/PROGRAM.' + f);
    const k = makeCodec(P4, B);
    const L = k.entries(B);
    const total = L.reduce((a, e) => a + 1 + e.len, 0);
    const last = L[L.length - 1];
    const end = last.off + last.len;
    console.log(f + ' ' + tag + ': ' + L.length + ' Eintraege, Datenbytes=' + total +
      ', letztes Ende=0x' + end.toString(16) + ', Datei=0x' + B.length.toString(16) +
      ', Rest danach=' + (B.length - end) + ' B, max L=' + Math.max(...L.map(e => e.len)));
  }
}
