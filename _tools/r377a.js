// r377a.js — Baumstatistik: Wie viel Platz brauchen die Baeume, was laesst sich sparen?
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { buildHuffman, serialize } = require('./trees.js');
const { fromText } = require('./text.js');

const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const progs = {
  '507': F.readFile('D_SAVIOR/PROGRAM.507'),
  '508': F.readFile('D_SAVIOR/PROGRAM.508'),
  '509': F.readFile('D_SAVIOR/PROGRAM.509'),
  '517': F.readFile('D_SAVIOR/PROGRAM.517'),
};
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
const { makeCodec } = require('./codec.js');
const k = makeCodec(P4, progs['507']);

// Text aus de.txt holen (gleiche Logik wie build_de)
const map = new Map();
for (const line of fs.readFileSync('_work/de.txt', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([\d,/]+)=(.*)$/);
  if (!m) continue;
  const val = m[2];
  for (const key of m[1].split(',')) {
    const mm = key.match(/^(\d{3})\/(\d{4})$/);
    if (mm) map.set(mm[1] + ':' + parseInt(mm[2], 10), val);
  }
}
const counts = new Map();
function bump(ctx, sym) {
  if (!counts.has(ctx)) counts.set(ctx, new Map());
  const m = counts.get(ctx);
  m.set(sym, (m.get(sym) || 0) + 1);
}
for (const [key, text] of map) {
  const f = key.split(':')[0];
  if (!progs[f]) continue;
  let syms;
  try { syms = fromText(text); } catch (e) { continue; }
  if (syms[syms.length - 1] !== 0x83) syms.push(0x83);
  let ctx = 0x83;
  for (const s of syms) { bump(ctx, s); ctx = s; }
}
function sizeOf(m) {
  const t = buildHuffman(m);
  const { leaves, bits } = serialize(t);
  return leaves.length + Math.ceil(bits.length / 8);
}
const sizes = [...counts].map(([ctx, m]) => ({ ctx, size: sizeOf(m), leaves: m.size, n: [...m.values()].reduce((a, b) => a + b, 0) }));
sizes.sort((a, b) => a.ctx - b.ctx);
let total = 0;
for (const s of sizes) total += s.size;
console.log('Baeume: ' + sizes.length + ', Gesamt: ' + total + ' B  (Platz: ' + (0x25FC9 - 0x256E6) + ' B)');
console.log('Zu viel: ' + (total - (0x25FC9 - 0x256E6)) + ' B');
sizes.sort((a, b) => a.size - b.size);
console.log('\nKleinste 20 Baeume:');
for (const s of sizes.slice(0, 20)) console.log('  Kontext 0x' + s.ctx.toString(16).padStart(2, '0') + ': ' + s.size + ' B, ' + s.leaves + ' Symbole, ' + s.n + ' Vorkommen');
