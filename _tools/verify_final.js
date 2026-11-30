// verify_final.js — Endkontrolle der fertigen DE-Disc
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');

const FILE = 'Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin';
const F = makeFsm(fs.readFileSync(FILE));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');

// 1) Terminator
const term = P4.readUInt16BE(0x256e4);
console.log('Terminator @0x256E4: 0x' + term.toString(16));

// 2) Umlaut-Glyphen in beiden Schriften vorhanden?
const fonts = [{ n: '8x12', s: 0x15774, h: 12 }, { n: '8x15', s: 0x15c3a, h: 15 }];
for (const f of fonts) {
  let ok = 0;
  for (const code of [0x5b, 0x5c, 0x5d, 0x5e, 0x5f, 0x60, 0x7b]) {
    const o = f.s + (code - 0x21) * f.h;
    let bits = 0;
    for (let i = 0; i < f.h; i++) bits += P4[o + i].toString(2).split('1').length - 1;
    if (bits > 0) ok++;
  }
  console.log('Schrift ' + f.n + ': ' + ok + '/7 Umlaut-Glyphen belegt');
}

// 3) Alle Eintraege dekodieren
let total = 0, bad = 0, withUmlaut = 0;
for (const num of ['507', '508', '509', '517']) {
  const B = F.readFile('D_SAVIOR/PROGRAM.' + num);
  const k = makeCodec(P4, B);
  const list = k.entries(B);
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    total++;
    try {
      const t = toText(k.decode(0x2B9000 + e.off, e.len * 8).out);
      if (!t.endsWith('{83}')) bad++;
      if (/[äöüßÄÖÜ]/.test(t)) withUmlaut++;
    } catch (err) { bad++; }
  }
  console.log(num + ': ' + list.length + ' Eintraege');
}
console.log('Gesamt: ' + total + '  Fehler: ' + bad + '  mit Umlauten: ' + withUmlaut);

// 4) Menue-Tabelle
const P6 = F.readFile('D_SAVIOR/PROGRAM.506');
const txt = [];
let p = 0x24d04;
while (p < 0x2545c) {
  const len = P6.readUInt16BE(p);
  if (len === 0xffff) break;
  let s = '';
  for (let i = 0; i < len; i++) {
    const c = P6.readUInt16BE(p + 2 + i * 2);
    if (c >= 32 && c < 127) s += String.fromCharCode(c);
  }
  txt.push(s);
  p += 2 + len * 2 + 2;
}
const menu = txt.join(' | ');
console.log('Menue: ' + txt.length + ' Texte, deutsch: ' +
  ['Spiel mit Daten', 'Zum BIOS', 'NEUE DATEN', 'Loeschen', 'Nicht formatiert'].filter((x) => menu.includes(x)).length + '/5 Marker');

// 5) Track 2 (EU-Audio) unveraendert?
const eu = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
console.log('Track 1 Groesse EU: ' + fs.statSync('Original_CD/Dark Savior (Europe) (Track 1).bin').size +
  '  DE: ' + fs.statSync(FILE).size);
