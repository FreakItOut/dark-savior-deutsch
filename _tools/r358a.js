// r358a.js — Enthaelt PROGRAM.011 Huffman-Text? (Original- vs DE-Baeume)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const DE = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const euP4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const deP4 = DE.readFile('D_SAVIOR/PROGRAM.004');
const name = process.argv[2] || 'D_SAVIOR/PROGRAM.011';
const d = EU.readFile(name);
const kEu = makeCodec(euP4, d);
const kDe = makeCodec(deP4, d);
function score(k, off, nbits) {
  let t;
  try { t = toText(k.decode(0x2B9000 + off, nbits).out); } catch (e) { return null; }
  const cut = t.indexOf('{83}');
  const s = cut >= 0 ? t.slice(0, cut) : t.slice(0, 40);
  if (s.length < 24) return null;
  const ok = (s.match(/[A-Za-z0-9 .,'!?\-:;\n]/g) || []).length / s.length;
  return ok > 0.95 ? s : null;
}
for (const [tag, k] of [['EU-Baeume', kEu], ['DE-Baeume', kDe]]) {
  let hits = 0, sample = null;
  for (let off = 0; off < d.length - 8; off += 1) {
    const s = score(k, off, 320);
    if (s) { hits++; if (!sample && s.length > 40) sample = { off, s }; }
  }
  console.log(tag + ': ' + hits + ' lesbare Starts' + (sample ? '  Bsp @0x' + sample.off.toString(16) + ': ' + JSON.stringify(sample.s.slice(0, 100)) : ''));
}
