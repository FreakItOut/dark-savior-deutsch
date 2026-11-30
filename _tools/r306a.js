// r306a.js — Umlauttest-Disc verifizieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Umlauttest/Dark Savior (Umlauttest) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const B = F.readFile('D_SAVIOR/PROGRAM.507');
const k = makeCodec(P4, B);
const L = k.entries(B);
let ok = 0;
const expect = 'A {5b}{5c}{5d}{5e}{5f}{60} B\nC {7b}{7c}{7d}{7e} D\nE - ! ? . F{83}';
for (const e of L) {
  const t = toText(k.decode(0x2B9000 + e.off, e.len * 8).out);
  if (t === expect) ok++;
}
console.log('507: ' + ok + '/' + L.length + ' mit Testtext');
console.log('Terminator @0x256E4 = 0x' + P4.readUInt16BE(0x256E4).toString(16));
// 508..517 unveraendert deutsch?
for (const f of ['508', '509', '517']) {
  const Bx = F.readFile('D_SAVIOR/PROGRAM.' + f);
  const kx = makeCodec(P4, Bx);
  const Lx = kx.entries(Bx);
  console.log(f + ': ' + toText(kx.decode(0x2B9000 + Lx[0].off, Lx[0].len * 8).out).slice(0, 40));
}
