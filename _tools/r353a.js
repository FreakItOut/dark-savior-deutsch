// r353a.js — verwenden andere Dateien die Huffman-Baeume aus PROGRAM.004?
// Test: Originaldateien mit den ORIGINAL-Baeumen dekodieren und Lesbarkeit messen.
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');

const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');

// Dateiliste
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(EU.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(EU.readDir(20), '');

const scored = [];
for (const name of files) {
  if (!/PROGRAM\.\d+$/.test(name)) continue;
  let d;
  try { d = EU.readFile(name); } catch (e) { continue; }
  const k = makeCodec(P4, d);
  // alle 16-Byte-Raster testen
  let best = null;
  for (let off = 0; off + 32 < d.length; off += 2) {
    let text;
    try { text = toText(k.decode(0x2B9000 + off, 200).out); } catch (e) { continue; }
    // nur den Teil vor dem ersten {83} bewerten
    const cut = text.indexOf('{83}');
    const t = cut >= 0 ? text.slice(0, cut) : '';
    if (t.length < 20) continue;
    const ok = (t.match(/[A-Za-z0-9 .,'!?\-:;\n]/g) || []).length / t.length;
    if (ok > 0.97 && (!best || t.length > best.len)) best = { off, t, len: t.length };
  }
  if (best) scored.push({ name, off: best.off, len: best.len, sample: best.t.slice(0, 70) });
}
scored.sort((a, b) => b.len - a.len);
console.log('Dateien mit lesbarem Huffman-Text: ' + scored.length);
for (const s of scored.slice(0, 25)) {
  console.log(s.name + ' @0x' + s.off.toString(16) + ' (' + s.len + '): ' + JSON.stringify(s.sample));
}
