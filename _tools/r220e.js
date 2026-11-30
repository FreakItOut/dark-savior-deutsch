// r220e.js — alle Dateien nach Textbank-Struktur absuchen und Proben dekodieren
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');

const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const files = [];
(function walk(entries, prefix) {
  for (const e of entries) {
    if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(EU.readDir(e.extent), prefix + e.name + '/'); }
    else files.push(prefix + e.name);
  }
})(EU.readDir(20), '');

for (const name of files) {
  if (!/PROGRAM\.\d+$/.test(name)) continue;
  let B; try { B = EU.readFile(name); } catch (e) { continue; }
  if (B.length < 64) continue;
  const ptr = B.readUInt32BE(4);
  if (ptr < 0x2B0000 || ptr > 0x2C0000) continue;
  const off = ptr - 0x2B9000;
  if (off < 0 || off + 2 > B.length) continue;
  const tsize = B.readUInt16BE(off);
  if (tsize < 2 || tsize > 64 || (tsize - 2) % 2) continue;
  const ng = (tsize - 2) / 2;
  let o = off + tsize;
  let ok0 = 0, n = ng * 256, probe = [];
  let bad = 0;
  for (let i = 0; i < Math.min(n, 40); i++) {
    const L = B[o]; if (o + 1 + L > B.length) { bad++; break; }
    o += 1 + L;
  }
  if (bad) continue;
  // Probe dekodieren mit den Originalbaeumen von PROGRAM.004
  const k = makeCodec(P4, B);
  let list;
  try { list = k.entries(B); } catch (e) { continue; }
  for (let i = 0; i < Math.min(6, list.length); i++) {
    const e = list[i];
    const r = k.decode(0x2B9000 + e.off, e.len * 8 + 8);
    probe.push(toText(r.out).slice(0, 40).replace(/\n/g, ' / '));
  }
  console.log('BANK? ' + name.padEnd(24) + ' groesse=' + B.length + ' head=0x' + ptr.toString(16) + ' tsize=' + tsize + ' eintraege=' + n);
  for (const p of probe) console.log('        ' + JSON.stringify(p));
}
