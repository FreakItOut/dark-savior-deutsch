// r373a.js — Welche Bankdateien liegen (sonst noch) im Fehler-RAM?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const ram = fs.readFileSync('_work/fehler_ram.bin');
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const files = ['PROGRAM.507', 'PROGRAM.508', 'PROGRAM.509', 'PROGRAM.517'];
for (const name of files) {
  const de = DE.readFile('D_SAVIOR/' + name);
  const eu = EU.readFile('D_SAVIOR/' + name);
  // Proben aus dem Eintragsbereich
  const probes = [0x2000, 0x2100, 0x3000, 0x8000, 0x10000, 0x14000];
  let deHits = 0, euHits = 0, where = [];
  for (const o of probes) {
    const i = ram.indexOf(de.slice(o, o + 24));
    if (i >= 0) { deHits++; where.push('0x' + (0x0f0000 + i).toString(16)); }
    if (ram.indexOf(eu.slice(o, o + 24)) >= 0) euHits++;
  }
  console.log(name + ': DE-Proben ' + deHits + '/' + probes.length + '  EU-Proben ' + euHits + '/' + probes.length + (where.length ? '  bei ' + where.slice(0, 3).join(', ') : ''));
}
