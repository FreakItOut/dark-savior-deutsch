// r362a.js — Baumtabelle in allen vorhandenen Builds mit EU vergleichen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin')).readFile('D_SAVIOR/PROGRAM.004');
const builds = {
  '_dist(09.11)': '_dist/de_track1.bin',
  'diag(12.11)': '_work/diag_track1.bin',
  'testfont(12.11)': '_work/testfont_track1.bin',
  'Umlauttest': 'Umlauttest/Dark Savior (Umlauttest) (Track 1).bin',
  'Deutsch_Patch': 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin',
};
function table(buf) { const o = []; for (let c = 0; c < 132; c++) o.push(buf.readUInt16BE(0x255dc + c * 2)); return o; }
const eu = table(EU);
for (const [tag, p] of Object.entries(builds)) {
  if (!fs.existsSync(p)) { console.log(tag + ': fehlt'); continue; }
  const d = makeFsm(fs.readFileSync(p)).readFile('D_SAVIOR/PROGRAM.004');
  const t = table(d);
  let same = 0;
  for (let c = 0; c < 132; c++) if (t[c] === eu[c]) same++;
  // Baumdaten vergleichen
  let td = 0;
  for (let i = 0x256e6; i < 0x25fc9; i++) if (d[i] !== EU[i]) td++;
  console.log(tag.padEnd(16) + ' Tabelle gleich: ' + same + '/132   Baumdaten geaendert: ' + td + ' B');
}
