// r212a.js — Diagnose: alle 507-Eintraege = "Test"
const fs = require('fs');
const path = require('path');
const { loadDisc, makeCodec } = require('./codec.js');
const { fromText } = require('./text.js');
const { buildHuffman, serialize, codes } = require('./trees.js');

const ROOT = path.resolve(__dirname, '..');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];
const TABLE_FILE = 0x255DC, TREE_START = 0x256E6, TREE_LIMIT = 0x25FC9, TREE_GAP = 0x2618E, TREE_GAP_END = 0x27000;

function parse(t) {
  const m = new Map();
  for (const line of t.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue;
    const g = line.match(/^([\d,\/]+)=(.*)$/);
    if (!g) continue;
    const v = g[2].replace(/\\n/g, '\n');
    for (const k of g[1].split(',')) {
      const mm = k.match(/^(\d{3})\/(\d{4})$/);
      if (mm) m.set(mm[1] + ':' + parseInt(mm[2], 10), v);
    }
  }
  return m;
}
const tr = parse(fs.readFileSync(path.join(ROOT, '_work', 'de.txt'), 'utf8'));
// alle 507-Eintraege auf "Test"
for (let i = 0; i < 1024; i++) tr.set('507:' + i, 'Test');

const deSyms = new Map();
for (const [k, v] of tr) {
  let s = fromText(v);
  if (s[s.length - 1] !== 0x83) s.push(0x83);
  deSyms.set(k, s);
}
const data = {};
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  const list = k.entries(B);
  const bank = B.readUInt32BE(4) - 0x2B9000;
  const tsize = B.readUInt16BE(bank);
  const syms = list.map(e => k.decode(0x2B9000 + e.off, e.len * 8).out);
  data[f] = { B, list, bank, tsize, ngroups: (tsize - 2) / 2, syms };
}
const prog = Buffer.from(D.program);
prog[0x256E4]=0x00; prog[0x256E5]=0x83;
const finalSyms = {};
for (const f of FILES) finalSyms[f] = data[f].syms.map((s, i) => deSyms.get(f + ':' + i) || s);
const counts = new Map();
for (const f of FILES) for (const syms of finalSyms[f]) {
  let ctx = 0x83;
  for (const s of syms) { if (!counts.has(ctx)) counts.set(ctx, new Map()); counts.get(ctx).set(s, (counts.get(ctx).get(s) || 0) + 1); ctx = s; }
}
const trees = new Map();
for (const [ctx, m] of counts) trees.set(ctx, buildHuffman(m));
let cursor = TREE_START;
const offsets = new Map();
for (const ctx of [...trees.keys()].sort((a, b) => a - b)) {
  const { leaves, bits } = serialize(trees.get(ctx));
  const need = leaves.length + Math.ceil(bits.length / 8);
  if (cursor + need > TREE_LIMIT && cursor < TREE_GAP) cursor = TREE_GAP;
  for (let i = 0; i < leaves.length; i++) prog[cursor + leaves.length - 1 - i] = leaves[i];
  let p = cursor + leaves.length;
  for (let i = 0; i < bits.length; i += 8) { let v = 0; for (let b = 0; b < 8; b++) v = (v << 1) | (bits[i + b] || 0); prog[p++] = v; }
  offsets.set(ctx, (cursor + leaves.length) - TABLE_FILE);
  cursor += need;
}
for (let c = 0; c < 132; c++) prog.writeUInt16BE(offsets.get(c) || 0, TABLE_FILE + c * 2);
const enc = new Map();
for (const [ctx, root] of trees) enc.set(ctx, codes(root));
const chunks = {};
for (const f of FILES) {
  chunks[f] = finalSyms[f].map(syms => {
    const out = []; let acc = 0, n = 0, ctx = 0x83;
    for (const s of syms) {
      for (const b of enc.get(ctx).get(s)) { acc = (acc << 1) | b; if (++n === 8) { out.push(acc & 0xFF); acc = 0; n = 0; } }
      ctx = s;
    }
    if (n) out.push((acc << (8 - n)) & 0xFF);
    return Buffer.from(out);
  });
}
const newBanks = {};
for (const f of FILES) {
  const { B, bank, tsize, ngroups } = data[f];
  const nb = Buffer.from(B);
  let o = bank + tsize; const ends = [];
  for (let g = 0; g < ngroups; g++) {
    for (let i = 0; i < 256; i++) { const c = chunks[f][g * 256 + i]; nb[o] = c.length; c.copy(nb, o + 1); o += 1 + c.length; }
    ends.push(o - bank);
  }
  for (let g = 0; g < ngroups; g++) nb.writeUInt16BE(ends[g], bank + 2 + g * 2);
  newBanks[f] = nb;
}
const track = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const out = Buffer.from(track);
const writeFile = (name, buf) => {
  const f = D.fs.lookup(name);
  for (let i = 0; i < buf.length; i++) { const lba = f.extent + Math.floor(i / 2048); out[lba * 2352 + 16 + (i % 2048)] = buf[i]; }
};
writeFile('D_SAVIOR/PROGRAM.004', prog);
for (const f of FILES) writeFile('D_SAVIOR/PROGRAM.' + f, newBanks[f]);
fs.writeFileSync(path.join(ROOT, '_work', 'diag_track1.bin'), out);
console.log('Diagnose-Track geschrieben. Alle 507-Eintraege = "Test".');
