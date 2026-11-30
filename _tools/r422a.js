// r422a.js — Ist High-Work-RAM (0x06000000) im Save State enthalten?
const fs = require('fs');
const ram = fs.readFileSync('_work/fehler_ram.bin');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p496 = F.readFile('D_SAVIOR/PROGRAM.496');
const probes = [0x0, 0x1000, 0x2000, 0x10000, 0x20000];
for (const o of probes) {
  const i = ram.indexOf(p496.slice(o, o + 32));
  console.log('PROGRAM.496@0x' + o.toString(16) + ' im RAM: ' + (i >= 0 ? '0x' + i.toString(16) : '-'));
}
// wramh_be.bin pruefen
const w = fs.readFileSync('_work/wramh_be.bin');
for (const o of probes) {
  const i = w.indexOf(p496.slice(o, o + 32));
  console.log('wramh: P496@0x' + o.toString(16) + ': ' + (i >= 0 ? '0x' + i.toString(16) : '-'));
}
// Enthaelt wramh Text? Suche ASCII
for (const t of ['Rose', 'DATA', 'Bilan', 'Mysterious']) {
  const i = w.indexOf(Buffer.from(t, 'latin1'));
  console.log('wramh ASCII "' + t + '": ' + (i >= 0 ? '0x' + i.toString(16) : '-'));
}
