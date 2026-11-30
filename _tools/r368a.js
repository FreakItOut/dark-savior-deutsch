// r368a.js — Kandidaten-Dateien nach baumkodiertem Text absuchen (englische Woerter)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const euP4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const WORDS = ['the ', 'you', ' is ', 'ing', 'and ', 'to ', 'of ', 'that', 'have', 'what', 'this', ' with'];
const files = process.argv.slice(2);
for (const name of files) {
  let d;
  try { d = EU.readFile(name); } catch (e) { console.log(name + ': ' + e.message); continue; }
  const k = makeCodec(euP4, d);
  let good = [], tested = 0;
  for (let off = 0; off + 4 < d.length; off++) {
    const L = d[off];
    if (L < 10 || L > 220) continue;
    tested++;
    let r;
    try { r = k.decode(0x2B9000 + off + 1, L * 8); } catch (e) { continue; }
    if (r.err || Math.ceil(r.used / 8) !== L) continue;
    const t = toText(r.out);
    if (!t.endsWith('{83}')) continue;
    const s = t.slice(0, -4);
    if (s.length < 12) continue;
    const score = WORDS.filter((w) => s.toLowerCase().includes(w)).length;
    if (score >= 2) good.push({ off, L, s, score });
  }
  console.log('\n' + name + ': ' + tested + ' Kandidaten, ' + good.length + ' mit englischen Woertern');
  good.sort((a, b) => b.score - a.score);
  for (const g of good.slice(0, 5)) console.log('  0x' + g.off.toString(16) + ' L=' + g.L + ' S=' + g.score + ': ' + JSON.stringify(g.s.slice(0, 100)));
}
