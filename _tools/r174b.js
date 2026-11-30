// r174b.js — Huffman-Decoder rekonstruieren und TESTEN
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const p4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const R = 0x292000;
const rd16 = o => p4.readUInt16BE(o);
const rd8 = o => p4[o];

console.log('Startkontext (4. Loader-Arg, u16 @Datei 0x1A34) = 0x' + rd16(0x1A34).toString(16));
console.log('Terminator-Verdacht @Datei 0x1A36 = 0x' + rd16(0x1A36).toString(16));

// Baumtabelle
const TREE_OFF = 0x255DC;
const trees = [];
for (let i = 0; i < 132; i++) trees.push(rd16(TREE_OFF + i * 2));
console.log('Baumtabelle: ' + trees.length + ' Eintraege; erster Baum @Datei 0x' + (TREE_OFF + trees[0]).toString(16));

// Binaerer Baum aus Praefix-Bitstring: 0 = innerer Knoten, 1 = Blatt + 8 Bit Symbol
function buildTree(startOff, bitOrder) {
  let ptr = startOff, mask = 0x80;
  function bit() {
    const b = rd8(ptr);
    let v;
    if (bitOrder === 'msb') { v = (b & mask) ? 1 : 0; mask >>= 1; }
    else { v = (b & mask) ? 1 : 0; mask = (mask === 1) ? 0x80 : (mask >> 1); }
    if (mask === 0) { ptr++; mask = 0x80; }
    return v;
  }
  let count = 0;
  function node() {
    if (count++ > 4096) throw new Error('Baum zu gross');
    if (bit() === 1) {
      let sym = 0;
      for (let i = 0; i < 8; i++) sym = (sym << 1) | bit();
      return { sym };
    }
    const l = node(), r = node();
    return { l, r };
  }
  return node();
}
// Test: Baum fuer Kontext 0x83 (Index 131)
const ctxStart = rd16(0x1A34);
console.log('Baum(0x83) Offsets: 0x' + trees[0x83 % 132].toString(16));
try {
  const t = buildTree(TREE_OFF + trees[0x83 % 132], 'msb');
  console.log('Baum fuer ctx 0x83 erfolgreich gebaut (Wurzel ok)');
} catch (e) { console.log('Baumaufbau msb: ' + e.message); }

// Eintragsdaten: 507, Eintrag #0
const f507 = EU.readFile('D_SAVIOR/PROGRAM.507');
const bank = 0x1FC4;
const tsize = rd16.call({ readUInt16BE(o) { return f507.readUInt16BE(o); } }, bank);
console.log('507 bank=0x' + bank.toString(16) + ' tsize=0x' + f507.readUInt16BE(bank).toString(16));
const entry0 = bank + f507.readUInt16BE(bank) + 1; // erstes Laengenbyte +1
console.log('Eintrag #0 Daten @0x' + entry0.toString(16) + ': ' + f507.slice(entry0, entry0 + 16).toString('hex'));

// Decoder-Test mit Varianten
function decodeEntry(dataOff, startCtx, bitOrder, treeBitOrder) {
  const cache = new Map();
  function getTree(ctx) {
    if (cache.has(ctx)) return cache.get(ctx);
    const idx = ctx % 132;
    const off = trees[idx];
    let t = null;
    if (off !== 0) { try { t = buildTree(TREE_OFF + off, treeBitOrder); } catch (e) { t = null; } }
    cache.set(ctx, t);
    return t;
  }
  let ptr = dataOff, mask = 0x80;
  function bit() {
    const b = f507[ptr];
    const v = (b & mask) ? 1 : 0;
    mask >>= 1;
    if (mask === 0) { mask = 0x80; ptr++; }
    return v;
  }
  let ctx = startCtx, out = [];
  for (let n = 0; n < 400; n++) {
    const t = getTree(ctx);
    if (!t) return { out, err: 'kein Baum fuer ctx 0x' + ctx.toString(16) };
    let node = t, guard = 0;
    while (node.sym === undefined) {
      const b = bit();
      node = b ? node.r : node.l;
      if (!node) return { out, err: 'Baumfehler' };
      if (guard++ > 64) return { out, err: 'zu tief' };
    }
    if (node.sym === 0x83) return { out, ok: true };
    out.push(node.sym);
    ctx = node.sym;
  }
  return { out, err: 'kein Terminator' };
}
for (const sc of [rd16(0x1A34), 0x83]) {
  for (const bo of ['msb', 'lsb']) {
    const r = decodeEntry(entry0, sc, 'msb', bo);
    const txt = r.out.map(c => (c >= 32 && c < 127) ? String.fromCharCode(c) : '.').join('');
    console.log('ctx=0x' + sc.toString(16) + ' treeBits=' + bo + ': ' + (r.err || 'OK') + ' | ' + r.out.length + ' Symbole | "' + txt.slice(0, 80) + '"');
  }
}
