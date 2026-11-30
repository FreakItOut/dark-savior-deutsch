// r198a.js — Neue Order-1-Baeume aus dem englischen Korpus bauen, Groesse messen, alles neu kodieren
const { loadDisc, makeCodec } = require('./codec.js');
const { buildHuffman, serialize, codes, treeSize } = require('./trees.js');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];

const corpus = {}; // file -> [syms]
const allEntries = [];
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  const list = k.entries(B);
  corpus[f] = [];
  for (const e of list) {
    const syms = k.decode(0x2B9000 + e.off, e.len * 8).out;
    corpus[f].push(syms);
    allEntries.push({ f, e, syms });
  }
}

// Order-1-Zaehlungen
const counts = new Map(); // ctx -> Map(sym,count)
const bump = (ctx, sym) => {
  if (!counts.has(ctx)) counts.set(ctx, new Map());
  const m = counts.get(ctx);
  m.set(sym, (m.get(sym) || 0) + 1);
};
for (const f of FILES) for (const syms of corpus[f]) {
  let ctx = 0x83;
  for (const s of syms) { bump(ctx, s); ctx = s; }
}
console.log('Kontexte mit Zaehlungen: ' + counts.size);

// Baeume bauen
const trees = new Map();
let totalBytes = 0;
const sizeList = [];
for (const [ctx, m] of [...counts].sort((a, b) => a[0] - b[0])) {
  const root = buildHuffman(m);
  trees.set(ctx, root);
  const sz = treeSize(root);
  totalBytes += sz.total;
  sizeList.push({ ctx, ...sz });
}
console.log('Baumdaten gesamt: ' + totalBytes + ' B');
console.log('  groesste Baeume: ' + sizeList.sort((a, b) => b.total - a.total).slice(0, 8).map(x => '0x' + x.ctx.toString(16) + ':' + x.leaves + 'L/' + x.total + 'B').join(' '));
console.log('  kleinste: ' + sizeList.slice(-5).map(x => '0x' + x.ctx.toString(16) + ':' + x.leaves + 'L').join(' '));

// Kodieren
const encoders = new Map();
for (const [ctx, root] of trees) encoders.set(ctx, codes(root));
function encodeSyms(syms) {
  let bits = 0, ctx = 0x83;
  const out = [];
  let acc = 0, n = 0;
  for (const s of syms) {
    const c = encoders.get(ctx).get(s);
    if (!c) return { err: 'kein Code 0x' + s.toString(16) + ' nach 0x' + ctx.toString(16) };
    for (const b of c) {
      acc = (acc << 1) | b; bits++;
      if (++n === 8) { out.push(acc & 0xFF); acc = 0; n = 0; }
    }
    ctx = s;
  }
  if (n) out.push((acc << (8 - n)) & 0xFF);
  return { out, bits };
}
let ok = 0, err = 0, totalEnc = 0, maxLen = 0, over255 = 0;
const perFile = {};
for (const f of FILES) {
  perFile[f] = { bytes: 0, max: 0, over: 0 };
  for (let i = 0; i < corpus[f].length; i++) {
    const r = encodeSyms(corpus[f][i]);
    if (r.err) { err++; if (err < 5) console.log('  ' + r.err); continue; }
    ok++;
    totalEnc += r.out.length;
    perFile[f].bytes += r.out.length;
    if (r.out.length > perFile[f].max) perFile[f].max = r.out.length;
    if (r.out.length > 255) { over255++; perFile[f].over++; }
  }
}
console.log('');
console.log('Neu kodiert: ok=' + ok + ' err=' + err + '  Bytes gesamt=' + totalEnc + '  max Eintrag=' + maxLen);
for (const f of FILES) console.log('  ' + f + ': ' + perFile[f].bytes + ' B (EU-Original siehe unten), max L=' + perFile[f].max + ', >255: ' + perFile[f].over);
