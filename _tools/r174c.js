// r174c.js — Variantensuche fuer das Baum-/Bitformat
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFileSync ? null : null;
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const F507 = EU.readFile('D_SAVIOR/PROGRAM.507');
const TREE_OFF = 0x255DC;
const trees = [];
for (let i = 0; i < 132; i++) trees.push(P4.readUInt16BE(TREE_OFF + i * 2));

function makeBuilder(leafBit, treeOrder) {
  return function build(startOff) {
    let ptr = startOff, mask = 0x80;
    function bit() {
      const b = P4[ptr];
      const v = (b & mask) ? 1 : 0;
      mask >>= 1; if (mask === 0) { mask = 0x80; ptr++; }
      return v;
    }
    let count = 0;
    function node() {
      if (++count > 3000) throw new Error('gross');
      if (bit() === leafBit) return { leaf: true };
      return { l: node(), r: node() };
    }
    return node();
  };
}
// Symbol separat lesen: Position merken
function makeBuilderSym(leafBit, treeOrder, symOrder) {
  return function build(startOff) {
    let ptr = startOff, mask = 0x80;
    function bit() {
      const b = P4[ptr];
      const v = (b & mask) ? 1 : 0;
      mask >>= 1; if (mask === 0) { mask = 0x80; ptr++; }
      return v;
    }
    let count = 0;
    function node() {
      if (++count > 3000) throw new Error('gross');
      if (bit() === leafBit) {
        let s = 0;
        if (symOrder === 'msb') { for (let i = 0; i < 8; i++) s = (s << 1) | bit(); }
        else { for (let i = 0; i < 8; i++) s |= bit() << i; }
        return { sym: s };
      }
      return { l: node(), r: node() };
    }
    return node();
  };
}
function decode(dataBuf, dataOff, startCtx, buildFn, term) {
  const cache = new Map();
  function getTree(ctx) {
    if (cache.has(ctx)) return cache.get(ctx);
    const off = trees[ctx % 132];
    let t = null;
    if (off) { try { t = buildFn(TREE_OFF + off); } catch (e) { t = null; } }
    cache.set(ctx, t); return t;
  }
  let ptr = dataOff, mask = 0x80;
  function bit() {
    const b = dataBuf[ptr];
    const v = (b & mask) ? 1 : 0;
    mask >>= 1; if (mask === 0) { mask = 0x80; ptr++; }
    return v;
  }
  let ctx = startCtx, out = [];
  for (let n = 0; n < 500; n++) {
    const t = getTree(ctx);
    if (!t) return { out, err: 'ctx 0x' + ctx.toString(16) };
    let node = t, g = 0;
    while (node.sym === undefined) {
      const b = bit(); node = b ? node.r : node.l;
      if (!node || ++g > 64) return { out, err: 'pfad' };
    }
    if (node.sym === term) return { out, ok: true };
    out.push(node.sym); ctx = node.sym;
  }
  return { out, err: 'lang' };
}
const bank = 0x1FC4;
const tsize = F507.readUInt16BE(bank);
const e0 = bank + tsize + 1;
const isP = c => (c >= 32 && c <= 126);
let best = null;
for (const leafBit of [1, 0])
  for (const symOrder of ['msb', 'lsb']) {
    const bf = makeBuilderSym(leafBit, 'msb', symOrder);
    const r = decode(F507, e0, 0x83, bf, 0x83);
    const txt = r.out.map(c => isP(c) ? String.fromCharCode(c) : '.').join('');
    const good = r.out.filter(isP).length / Math.max(1, r.out.length);
    console.log('leaf=' + leafBit + ' sym=' + symOrder + ': ' + (r.err || 'OK') + ' | ' + r.out.length + ' Sym | druckbar ' + (100 * good).toFixed(0) + '% | "' + txt.slice(0, 60) + '"');
    if (!best || (r.out.length > 3 && good > best.good)) best = { leafBit, symOrder, good, r };
  }
if (best) {
  console.log('');
  console.log('BESTE Variante: leaf=' + best.leafBit + ' sym=' + best.symOrder);
  const chars = best.r.out.map(c => (c >= 32 && c <= 126) ? String.fromCharCode(c) : '[' + c.toString(16) + ']').join('');
  console.log('  ' + chars.slice(0, 300));
}
