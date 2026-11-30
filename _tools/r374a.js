// r374a.js — FR-Stage-Text mit FR-Baeumen: kohaerente franzoesische Eintraege finden
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));
const frP4 = fs.readFileSync('_work/fr_PROGRAM004.bin');
const name = process.argv[2] || 'D_SAVIOR/PROGRAM.011';
const d = FR.readFile(name);
const k = makeCodec(frP4, d);
const WORDS = [' que ', ' vous ', ' est ', ' pas ', ' je ', ' les ', ' des ', ' une ', ' pour ', ' dans ', ' avec ', ' moi', "c'est", ' ne '];
const good = [];
for (let off = 12; off + 4 < d.length; off++) {
  const L = d[off];
  if (L < 10 || L > 220) continue;
  let r;
  try { r = k.decode(0x2B9000 + off + 1, L * 8); } catch (e) { continue; }
  if (r.err || Math.ceil(r.used / 8) !== L) continue;
  const t = toText(r.out);
  if (!t.endsWith('{83}')) continue;
  const s = t.slice(0, -4);
  if (s.length < 12) continue;
  if (/[^A-Za-z0-9 .,'!?\-:;\n{}\[\]]/.test(s)) continue;
  const score = WORDS.filter((w) => s.toLowerCase().includes(w)).length;
  if (score >= 3) good.push({ off, L, s, score });
}
console.log(name + ' (FR): ' + good.length + ' Treffer mit >=3 franz. Woertern');
good.sort((a, b) => b.score - a.score);
for (const g of good.slice(0, 8)) console.log('  0x' + g.off.toString(16) + ' L=' + g.L + ' S=' + g.score + ': ' + JSON.stringify(g.s.slice(0, 110)));
