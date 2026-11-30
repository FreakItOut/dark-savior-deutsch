// r505a.js — "bloom"/"Lavian" in verschobenen Byte-Kodierungen suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.004');
const words = ['bloom', 'Lavian', 'flower', 'Mysterious', 'Rose'];
function enc(s, f) { return Buffer.from([...s].map((c) => f(c.charCodeAt(0)) & 0xff)); }
const transforms = {
  '-0x20': (c) => c - 0x20,
  '+0x20': (c) => c + 0x20,
  'xor0x20': (c) => c ^ 0x20,
  'swapcase': (c) => c ^ 0x20,
  'rev': (c) => 0xff - c,
  'code-0x21': (c) => c - 0x21,
};
for (const [tag, f] of Object.entries(transforms)) {
  for (const w of words) {
    const n = enc(w, f);
    const i = d.indexOf(n);
    if (i >= 0) console.log(tag + ' "' + w + '" @0x' + i.toString(16));
  }
}
console.log('fertig');
