// r276a.js — JP-ISO: echte japanische Prosa finden (Kana-Filter)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const JP = makeFsm(fs.readFileSync('Original_CD_JP/Dark Savior (Japan) (Track 1).bin'));
const dec = new TextDecoder('shift_jis');
function sjisLen(d, i) {
  const a = d[i], b = d[i + 1];
  if ((a >= 0x81 && a <= 0x9f) && ((b >= 0x40 && b <= 0x7e) || (b >= 0x80 && b <= 0xfc))) return 2;
  if ((a >= 0xe0 && a <= 0xef) && ((b >= 0x40 && b <= 0x7e) || (b >= 0x80 && b <= 0xfc))) return 2;
  return 0;
}
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(JP.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(JP.readDir(20), '');
const summary = [];
for (const name of files) {
  if (/PROGRAM\.(513|516)$/.test(name)) continue;
  let d; try { d = JP.readFile(name); } catch (e) { continue; }
  if (d.length > 3 * 1024 * 1024) continue;
  let blocks = 0, best = '', bestOff = 0;
  for (let i = 0; i < d.length - 6; i++) {
    let j = i, s = '', kana = 0, kanji = 0;
    for (;;) {
      const L = sjisLen(d, j);
      if (!L) break;
      const t = dec.decode(d.slice(j, j + L));
      if (t === '\ufffd' || t.length !== 1) break;
      const isKana = /[\u3040-\u30ff]/.test(t);
      const isKanji = /[\u4e00-\u9fff]/.test(t);
      if (!isKana && !isKanji) break;
      if (isKana) kana++; else kanji++;
      s += t; j += L;
      if (s.length > 30) break;
    }
    if (s.length >= 6 && kana >= 4) {
      blocks++;
      if (s.length > best.length) { best = s; bestOff = i; }
      i = j;
    }
  }
  if (blocks >= 3) summary.push({ name, blocks, best, bestOff });
}
summary.sort((a, b) => b.blocks - a.blocks);
for (const s of summary.slice(0, 25)) console.log(s.name.padEnd(26) + ' Bl\u00f6cke=' + String(s.blocks).padStart(4) + '  @0x' + s.bestOff.toString(16) + '  ' + JSON.stringify(s.best));
console.log('Dateien mit Prosa: ' + summary.length);
