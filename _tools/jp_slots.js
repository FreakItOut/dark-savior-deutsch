// jp_slots.js - JP-Disc lesen (PROGRAM.439 & 495) an den Slotpositionen 167491 / 147728 usw.
// und den Hex-Stream vergleichen mit EU und FR.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const jpFsm = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));
const frFsm = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
function frmt(buf, off, n) {
  const hex = buf.slice(off, off + n).map(v => v.toString(16).padStart(2, '0')).join(' ');
  return hex;
}
// Vergleichsslots
const SLOTS = [
  { file: 'D_SAVIOR/PROGRAM.439', off: 167480, len: 128 },
  { file: 'D_SAVIOR/PROGRAM.495', off: 147715, len: 128 },
  { file: 'D_SAVIOR/PROGRAM.495', off: 147848, len: 48 },
  { file: 'D_SAVIOR/PROGRAM.495', off: 148484, len: 96 },
  { file: 'D_SAVIOR/PROGRAM.495', off: 148516, len: 48 },
];
for (const s of SLOTS) {
  let eu, jp, fr;
  try { eu = euFsm.readFile(s.file); jp = jpFsm.readFile(s.file); fr = frFsm.readFile(s.file); } catch (e) { console.log('skip', s.file); continue; }
  console.log('--- ' + s.file + ' @' + s.off + ' len ' + s.len + ' ---');
  console.log('EU ' + frmt(eu, s.off, s.len));
  console.log('FR ' + frmt(fr, s.off, Math.min(s.len, fr.length)));
  console.log('JP ' + frmt(jp, s.off, s.len));
}
