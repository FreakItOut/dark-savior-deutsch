// r238a.js — JP-ISO: Shift-JIS-Textbloecke finden (>=8 Zeichen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const JP = makeFsm(fs.readFileSync('Original_CD_JP/Dark Savior (Japan) (Track 1).bin'));
let dec;
try { dec = new TextDecoder('shift_jis'); } catch (e) { dec = null; }
console.log('TextDecoder shift_jis: ' + (dec ? 'ok' : 'fehlt'));
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(JP.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(JP.readDir(20), '');

function sjisLen(d, i) {
  const a = d[i];
  if (a >= 0x81 && a <= 0x9f) return 2;
  if (a >= 0xe0 && a <= 0xef) return 2;
  if (a >= 0xa1 && a <= 0xdf) return 1; // Halbbreite Kana
  return 0;
}
let total = 0;
for (const name of files) {
  let d; try { d = JP.readFile(name); } catch (e) { continue; }
  if (d.length > 3 * 1024 * 1024) continue;
  let i = 0;
  while (i < d.length) {
    let j = i, chars = 0, utf = '';
    while (j < d.length) {
      const L = sjisLen(d, j);
      if (!L || j + L > d.length) break;
      const a = d[j], b = L === 2 ? d[j + 1] : 0;
      if (L === 2 && !((b >= 0x40 && b <= 0x7e) || (b >= 0x80 && b <= 0xfc))) break;
      const t = dec ? dec.decode(Buffer.from(d.slice(j, j + L))) : '?';
      if (t === '\ufffd' || t === '?') break;
      utf += t; chars++; j += L;
    }
    if (chars >= 8) {
      console.log(name + ' @0x' + i.toString(16) + ': ' + JSON.stringify(utf));
      total++;
      i = j; continue;
    }
    i++;
  }
}
console.log('Bl\u00f6cke: ' + total);
