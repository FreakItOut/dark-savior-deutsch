// r364a.js — Baeume im 13.11-Save-State (ss5) mit EU/DE vergleichen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const sw = fs.readFileSync('_work/ss5_othr_swapped.bin');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin')).readFile('D_SAVIOR/PROGRAM.004');
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin')).readFile('D_SAVIOR/PROGRAM.004');
// Terminator-Region im RAM suchen (00 83 bei Datei 0x256E4)
const pat = Buffer.from([0x00, 0x83]);
let hits = [];
let i = -1;
while ((i = sw.indexOf(pat, i + 1)) >= 0) hits.push(i);
console.log('00 83 Treffer: ' + hits.length);
// PROGRAM.004-Anfang suchen (bekannte Bytes aus EU @0x0)
const probes = [0x0, 0x1000, 0x2000];
for (const off of probes) {
  const j = sw.indexOf(EU.slice(off, off + 16));
  console.log('EU@0x' + off.toString(16) + ' im ss5-RAM: ' + (j >= 0 ? '0x' + j.toString(16) : '-'));
}
// Baumtabelle suchen
const tbl = sw.indexOf(EU.slice(0x255dc, 0x255dc + 16));
console.log('EU-Baumtabelle im ss5-RAM: ' + (tbl >= 0 ? '0x' + tbl.toString(16) : '-'));
const tblDe = sw.indexOf(DE.slice(0x255dc, 0x255dc + 16));
console.log('DE-Baumtabelle im ss5-RAM: ' + (tblDe >= 0 ? '0x' + tblDe.toString(16) : '-'));
// Wenn Baumtabelle gefunden: Werte vergleichen
if (tbl >= 0) {
  const base = tbl - 0x255dc;
  let sameEu = 0, sameDe = 0;
  for (let c = 0; c < 132; c++) {
    const ramOff = sw.readUInt16BE(tbl + c * 2);
    if (ramOff === EU.readUInt16BE(0x255dc + c * 2)) sameEu++;
    if (ramOff === DE.readUInt16BE(0x255dc + c * 2)) sameDe++;
  }
  console.log('Baumtabelle ss5: gleich EU ' + sameEu + '/132, gleich DE ' + sameDe + '/132');
  // Baumdaten
  let dEu = 0, dDe = 0;
  for (let k = 0x256e6; k < 0x25fc9; k++) {
    const v = sw[base + k];
    if (v === EU[k]) dEu++;
    if (v === DE[k]) dDe++;
  }
  console.log('Baumdaten ss5: gleich EU ' + dEu + '/2275, gleich DE ' + dDe + '/2275');
}
