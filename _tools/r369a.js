// r369a.js — Koepfe der Kandidatendateien pruefen (Bankstruktur?)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const names = ['D_SAVIOR/PROGRAM.505', 'D_SAVIOR/PROGRAM.495', 'D_SAVIOR/PROGRAM.496', 'D_SAVIOR/PROGRAM.439',
  'D_SAVIOR/PROGRAM.325', 'D_SAVIOR/PROGRAM.098', 'D_SAVIOR/PROGRAM.046', 'D_SAVIOR/PROGRAM.048',
  'D_SAVIOR/PROGRAM.051', 'D_SAVIOR/PROGRAM.071', 'D_SAVIOR/PROGRAM.018', 'D_SAVIOR/PROGRAM.022',
  'D_SAVIOR/PROGRAM.040', 'D_SAVIOR/PROGRAM.094', '0BOOT.BIN', 'D_SAVIOR/PROGRAM.003', 'D_SAVIOR/PROGRAM.005'];
for (const n of names) {
  let d;
  try { d = F.readFile(n); } catch (e) { console.log(n + ': ' + e.message); continue; }
  const a = d.readUInt32BE(4);
  const u = d.readUInt32BE(0);
  console.log(n.padEnd(24) + ' len=0x' + d.length.toString(16).padStart(6) + '  u32@0=0x' + u.toString(16) + '  u32@4=0x' + a.toString(16) + '  @8=0x' + d.readUInt32BE(8).toString(16));
}
