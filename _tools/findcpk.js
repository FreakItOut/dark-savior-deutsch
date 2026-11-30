// findcpk.js — finde "CPK"-Strings und verdächtige Header in 0BOOT.BIN (EU/FR/JP)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');

const discs = [
  ['EU', path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')],
  ['FR', path.join(ROOT, '_work', 'fr_track1.bin')],
  ['JP', path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')],
];

for (const [tag, p] of discs) {
  const f = makeFsm(fs.readFileSync(p));
  const b = f.readFile('0BOOT.BIN');
  console.log('=== ' + tag + ' 0BOOT.BIN len=' + b.length);
  // ASCII-Strings >= 6 Zeichen
  let s = [];
  let cur = null;
  for (let i = 0; i < b.length; i++) {
    const c = b[i];
    if (c >= 32 && c < 127) { if (!cur) cur = { st: i, txt: '' }; cur.txt += String.fromCharCode(c); }
    else { if (cur && cur.txt.length >= 6) s.push(cur); cur = null; }
  }
  if (cur && cur.txt.length >= 6) s.push(cur);
  const interesting = s.filter(x => /CPK|CVID|COMP|VER|COPY|1995|SEGA|CRYPT|PACK|CODEC/i.test(x.txt));
  for (const x of interesting) console.log('  @' + x.st + ': "' + x.txt + '"');
  console.log('  (alle Strings: ' + s.length + ', gefiltert: ' + interesting.length + ')');
  // 10 Strings um CPK-Position herum ausgeben
  const cpk = interesting.find(x => /CPK/i.test(x.txt));
  if (cpk) {
    const idx = s.indexOf(cpk);
    console.log('  Kontext:');
    for (let j = Math.max(0, idx - 5); j <= Math.min(s.length - 1, idx + 8); j++)
      console.log('    @' + s[j].st + ': "' + s[j].txt + '"');
  }
}
