// r274a.js — JP 514/515: echte Shift-JIS-Prosa suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const JP = makeFsm(fs.readFileSync('Original_CD_JP/Dark Savior (Japan) (Track 1).bin'));
const dec = new TextDecoder('shift_jis');
function sjisLen(d, i) {
  const a = d[i], b = d[i + 1];
  if (a >= 0x81 && a <= 0x9f && ((b >= 0x40 && b <= 0x7e) || (b >= 0x80 && b <= 0xfc))) return 2;
  if (a >= 0xe0 && a <= 0xef && ((b >= 0x40 && b <= 0x7e) || (b >= 0x80 && b <= 0xfc))) return 2;
  if (a >= 0xa1 && a <= 0xdf) return 1;
  return 0;
}
for (const f of ['514', '515']) {
  const d = JP.readFile('D_SAVIOR/PROGRAM.' + f);
  console.log('\n===== JP PROGRAM.' + f + ' ' + d.length + ' B');
  let found = 0;
  for (let i = 0; i < d.length - 8 && found < 12; i++) {
    let j = i, s = '', kana = 0;
    for (;;) {
      const L = sjisLen(d, j);
      if (!L) break;
      const t = dec.decode(d.slice(j, j + L));
      if (t === '\ufffd') break;
      if (/[\u3040-\u30ff]/.test(t)) kana++;
      s += t; j += L;
      if (s.length > 40) break;
    }
    if (s.length >= 6 && kana >= 3) {
      console.log('  0x' + i.toString(16) + ': ' + JSON.stringify(s));
      found++; i = j;
    }
  }
  if (!found) console.log('  keine Prosa gefunden');
}
