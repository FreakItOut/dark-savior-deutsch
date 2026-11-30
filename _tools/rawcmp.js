// rawcmp.js – Direkter Hex-Vergleich DE vs FR für eine Datei ab Datei-Offset O
// Aufruf: node rawcmp.js PROGRAM.056 <offset> [Laenge]
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const deFsm = makeFsm(deBin), frFsm = makeFsm(frBin);
const prog = process.argv[2];
const off = parseInt(process.argv[3], 10) || 0;
const len = parseInt(process.argv[4], 10) || 512;
const isoPath = prog === '0BOOT.BIN' ? '0BOOT.BIN' : 'D_SAVIOR/' + prog;
const a = deFsm.readFile(isoPath), b = frFsm.readFile(isoPath);

function dump(buf, o, n, label) {
  console.log(label);
  for (let i = 0; i < n; i += 16) {
    const line = buf.slice(o + i, o + Math.min(i + 16, buf.length));
    const hex = [...line].map(x => x.toString(16).padStart(2, '0')).join(' ').padEnd(47);
    const asc = [...line].map(x => (x >= 32 && x < 127) ? String.fromCharCode(x) : (x >= 128 ? '·' : '.')).join('');
    console.log(`  ${o + i}  ${hex}  ${asc}`);
  }
}
dump(a, off, len, 'DE ' + isoPath);
console.log('');
dump(b, off, len, 'FR ' + isoPath);
