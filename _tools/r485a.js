// r485a.js — Alle PROGRAM.5xx als Textbank testen (Huffman mit PROGRAM.004-Baeumen)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
for (let n = 480; n <= 529; n++) {
  const name = 'D_SAVIOR/PROGRAM.' + n;
  let d;
  try { d = F.readFile(name); } catch (e) { continue; }
  if (d.length < 0x3000) continue;
  const addr = d.readUInt32BE(4);
  if (addr < 0x200000 || addr >= 0x300000) continue;
  const bankOff = addr - 0x2b9000;
  if (bankOff < 0 || bankOff + 8 > d.length) continue;
  const tsize = d.readUInt16BE(bankOff);
  if (tsize < 2 || tsize > 0x400 || (tsize - 2) / 2 > 16) continue;
  const ngroups = (tsize - 2) / 2;
  console.log('\n' + name + ':  Bank-Header @0x' + bankOff.toString(16) + '  Gruppen ' + ngroups + '  Datei ' + d.length);
  const k = makeCodec(P4, d, { bankBase: addr });
  try {
    const list = k.entries(d);
    console.log('   Eintraege: ' + list.length);
    for (let i = 0; i < Math.min(4, list.length); i++) {
      const e = list[i];
      const t = toText(k.decode(addr + e.off, e.len * 8).out);
      console.log('      #' + i + ' len=' + e.len + ' : ' + JSON.stringify(t.slice(0, 60)));
    }
  } catch (err) { console.log('   Fehler: ' + err.message); }
}
