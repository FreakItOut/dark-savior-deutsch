// build_de.js — Deutsche Patch-Erzeugung (mit Auto-Fit)
const fs = require('fs');
const path = require('path');
const { loadDisc, makeCodec } = require('./codec.js');
const { buildHuffman, serialize, codes } = require('./trees.js');
const { fromText } = require('./text.js');
const { patchFonts } = require('./font_umlauts.js');

const ROOT = path.resolve(__dirname, '..');
const FILES = ['507', '508', '509', '517'];
const TABLE_FILE = 0x255DC;
// WICHTIG: 0x256E4/0x256E5 enthaelt das Wort 0x0083. Das Spiel liest diesen Wert
// beim Start als Terminator-Konstante (state[2] in FUN_002a4e8c/FUN_002a4ee0).
// Wird er ueberschrieben, endet kein Text mehr -> Kauderwelsch. Baeume daher ab 0x256E6.
const TERMINATOR_AT = 0x256E4;
const TREE_START = 0x256E6;
const TREE_LIMIT = 0x25FC9;
const TREE_GAP = 0x2618E;
const TREE_GAP_END = 0x27000;

function parseTranslations(text) {
  const map = new Map();
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue;
    const m = line.match(/^([\d,/]+)=(.*)$/);
    if (!m) continue;
    const val = m[2].replace(/\\n/g, '\n');
    for (const k of m[1].split(',')) {
      const mm = k.match(/^(\d{3})\/(\d{4})$/);
      if (!mm) continue;
      map.set(mm[1] + ':' + parseInt(mm[2], 10), val);
    }
  }
  return map;
}

const D = loadDisc();
const progOrig = D.program;
const data = {};
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(progOrig, B);
  const list = k.entries(B);
  const bank = B.readUInt32BE(4) - 0x2B9000;
  const tsize = B.readUInt16BE(bank);
  const ngroups = (tsize - 2) / 2;
  const syms = [];
  for (const e of list) syms.push(k.decode(0x2B9000 + e.off, e.len * 8).out);
  const last = list[list.length - 1];
  data[f] = { B, list, bank, tsize, ngroups, syms, budget: last.off + last.len };
}

let tr = new Map();
const trPath = path.join(ROOT, '_work', 'de.txt');
if (fs.existsSync(trPath)) tr = parseTranslations(fs.readFileSync(trPath, 'utf8'));
console.log('Uebersetzungen geladen: ' + tr.size);

// Uebersetzungen als Symbolfolgen vorbereiten
const deSyms = new Map();
const errors = [];
for (const [key, text] of tr) {
  try {
    let syms = fromText(text);
    // Der Kontexttabelle des Spiels hat nur 132 Eintraege (0x00..0x83):
    // Symbole > 0x83 sind nicht kodierbar (nach ihnen muesste ein Kontext
    // > 0x83 nachgeschlagen werden).
    const bad = syms.find((s) => s > 0x83);
    if (bad !== undefined) throw new Error('Symbol 0x' + bad.toString(16) + ' > 0x83 nicht erlaubt');
    if (syms[syms.length - 1] !== 0x83) syms.push(0x83);
    deSyms.set(key, syms);
  } catch (e) { errors.push(key + ': ' + e.message); }
}
console.log('Gueltig: ' + deSyms.size + '  Fehler: ' + errors.length);
for (const e of errors.slice(0, 8)) console.log('   ' + e);

// --- Build-Funktion ---
function build(reverted) {
  const prog = Buffer.from(progOrig);
  // Umlaut-Glyphen in die beiden Dialogschriften schreiben
  patchFonts(prog);
  // Terminator-Konstante des Spiels unangetastet lassen (wird zur Laufzeit gelesen)
  prog[TERMINATOR_AT] = 0x00;
  prog[TERMINATOR_AT + 1] = 0x83;
  const finalSyms = {};
  for (const f of FILES) {
    finalSyms[f] = data[f].syms.map((s, i) => {
      const key = f + ':' + i;
      if (deSyms.has(key) && !reverted.has(key)) return deSyms.get(key);
      return s;
    });
  }
  // Baeume
  const counts = new Map();
  const bump = (ctx, sym) => {
    if (!counts.has(ctx)) counts.set(ctx, new Map());
    const m = counts.get(ctx); m.set(sym, (m.get(sym) || 0) + 1);
  };
  for (const f of FILES) for (const syms of finalSyms[f]) {
    let ctx = 0x83;
    for (const s of syms) { bump(ctx, s); ctx = s; }
  }
  // WICHTIG: Die Baumdaten duerfen NUR in den Originalbereich
  // 0x256E6..0x25FC9. Alles darueber (ab ca. 0x26150) benutzt das Spiel zur
  // Laufzeit als Stack - dort platzierte Baeume werden ueberschrieben und der
  // Dialog wird zu Kauderwelsch (im Save State nachgewiesen).
  // Deshalb werden seltene Kontexte zu gemeinsamen Baeumen zusammengelegt
  // (das Spiel erlaubt, dass mehrere Kontexte denselben Baum teilen).
  const sizeOfMap = (m) => {
    const s = serialize(buildHuffman(m));
    return s.leaves.length + Math.ceil(s.bits.length / 8);
  };
  const mergeMaps = (a, b) => {
    const m = new Map(a);
    for (const [k, v] of b) m.set(k, (m.get(k) || 0) + v);
    return m;
  };
  const groups = [...counts].map(([ctx, m]) => ({ ctxs: [ctx], m: new Map(m) }));
  const TREE_SPACE = TREE_LIMIT - TREE_START;
  const occOf = (m) => { let n = 0; for (const v of m.values()) n += v; return n; };
  let merges = 0;
  let totalTreeBytes = groups.reduce((a, g) => a + sizeOfMap(g.m), 0);
  if (totalTreeBytes > TREE_SPACE) {
    // Seltene Kontexte zuerst in eine Sammelgruppe legen - das kostet fast
    // keine Kompressionsguete, spart aber viel Platz.
    const order = groups.map((g, i) => i).sort((i, j) => occOf(groups[i].m) - occOf(groups[j].m));
    const misc = { ctxs: [], m: new Map(), merged: true };
    const used = new Set();
    for (const idx of order) {
      if (totalTreeBytes <= TREE_SPACE) break;
      const g = groups[idx];
      const merged = mergeMaps(misc.m, g.m);
      const before = (misc.m.size ? sizeOfMap(misc.m) : 0) + sizeOfMap(g.m);
      const after = sizeOfMap(merged);
      misc.m = merged;
      misc.ctxs.push(...g.ctxs);
      used.add(idx);
      totalTreeBytes = totalTreeBytes - before + after;
      merges++;
    }
    const rest = groups.filter((g, i) => !used.has(i));
    if (misc.ctxs.length) rest.push(misc);
    groups.length = 0;
    groups.push(...rest);
    totalTreeBytes = groups.reduce((a, g) => a + sizeOfMap(g.m), 0);
  }
  if (totalTreeBytes > TREE_SPACE) {
    throw new Error('Baumdaten passen nicht in 0x256E6..0x25FC9 (' + totalTreeBytes + ' > ' + TREE_SPACE + ')');
  }
  const trees = new Map();
  for (const g of groups) {
    const tree = buildHuffman(g.m);
    for (const ctx of g.ctxs) trees.set(ctx, tree);
  }

  // Platzieren (geteilte Baeume nur einmal schreiben)
  const offsets = new Map();
  let cursor = TREE_START;
  let treeBytes = 0, nTrees = 0;
  const placed = new Map();
  for (const ctx of [...trees.keys()].sort((a, b) => a - b)) {
    const tree = trees.get(ctx);
    if (placed.has(tree)) { offsets.set(ctx, placed.get(tree)); continue; }
    const { leaves, bits } = serialize(tree);
    const need = leaves.length + Math.ceil(bits.length / 8);
    if (cursor + need > TREE_LIMIT) {
      throw new Error('Baumdaten laufen ueber 0x' + TREE_LIMIT.toString(16) + ' hinaus - Laufzeit-Stack!');
    }
    for (let i = 0; i < leaves.length; i++) prog[cursor + leaves.length - 1 - i] = leaves[i];
    let p = cursor + leaves.length;
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let b = 0; b < 8; b++) v = (v << 1) | (bits[i + b] || 0);
      prog[p++] = v;
    }
    const off = (cursor + leaves.length) - TABLE_FILE;
    placed.set(tree, off);
    offsets.set(ctx, off);
    cursor += need; treeBytes += need; nTrees++;
  }
  if (merges) console.log('Baeume zusammengelegt: ' + merges + ' Kontexte (Platz im Originalbereich)');
  for (let c = 0; c < 132; c++) prog.writeUInt16BE(offsets.get(c) || 0, TABLE_FILE + c * 2);
  if (prog[TERMINATOR_AT] !== 0x00 || prog[TERMINATOR_AT + 1] !== 0x83) {
    throw new Error('Terminator-Konstante bei 0x' + TERMINATOR_AT.toString(16) + ' ueberschrieben');
  }

  // Kodieren
  const enc = new Map();
  for (const [ctx, root] of trees) enc.set(ctx, codes(root));
  const encSyms = syms => {
    const out = [];
    let acc = 0, n = 0, ctx = 0x83;
    for (const s of syms) {
      const c = enc.get(ctx) && enc.get(ctx).get(s);
      if (!c) throw new Error('kein Code 0x' + s.toString(16) + ' nach 0x' + ctx.toString(16));
      for (const b of c) {
        acc = (acc << 1) | b;
        if (++n === 8) { out.push(acc & 0xFF); acc = 0; n = 0; }
      }
      ctx = s;
    }
    if (n) out.push((acc << (8 - n)) & 0xFF);
    return Buffer.from(out);
  };
  const chunks = {};
  const enLens = {};
  const sizes = {};
  for (const f of FILES) {
    chunks[f] = finalSyms[f].map(encSyms);
    enLens[f] = data[f].list.map(e => e.len);
    sizes[f] = chunks[f].reduce((a, c) => a + 1 + c.length, 0);
  }
  return { prog, chunks, enLens, sizes, treeBytes, nTrees, finalSyms };
}

// --- Auto-Fit: gewinnbasiert, garantiert passend ---
if (process.env.DEBUG_SIZES) {
  const rEmpty = build(new Set());
  const rAll = build(new Set(deSyms.keys()));
  console.log('Debug leer : ' + FILES.map(f => f + '=' + rEmpty.sizes[f]).join(' '));
  console.log('Debug alle : ' + FILES.map(f => f + '=' + rAll.sizes[f]).join(' '));
}
let res = null;
const allKeys = [...deSyms.keys()];
const fits = r => FILES.every(f => r.sizes[f] <= data[f].budget - (data[f].bank + data[f].tsize));
let rev = new Set();
{
  // Prioritaet: Eintraege, die am meisten Platz sparen, zuerst behalten
  const base = build(new Set());
  const prio = [];
  for (const f of FILES) for (let i = 0; i < data[f].syms.length; i++) {
    const key = f + ':' + i;
    if (!deSyms.has(key)) continue;
    const gain = base.chunks[f][i].length - base.enLens[f][i];
    prio.push({ key, gain, prot: i < 60 ? 1 : 0 });
  }
  prio.sort((a, b) => b.prot - a.prot || a.gain - b.gain);
  let best = null;
  for (let p = 100; p >= 0; p -= 1) {
    const n = Math.round(prio.length * p / 100);
    rev = new Set(prio.slice(n).map(x => x.key));
    const r = build(rev);
    if (fits(r)) { best = { n, res: r }; break; }
  }
  if (!best) { rev = new Set(allKeys); best = { n: 0, res: build(rev) }; }
  res = best.res;
  console.log('Auto-Fit: ' + (prio.length - best.n) + ' zurueckgesetzt, ' + best.n + ' deutsch aktiv');
}
if (!fits(res)) {
  for (const f of FILES) console.log('   ' + f + ' ' + res.sizes[f] + ' / ' + (data[f].budget - (data[f].bank + data[f].tsize)));
  throw new Error('Build passt nicht');
}
const reverted = rev;// --- Ergebnis ---
console.log('Baeume: ' + res.nTrees + ', ' + res.treeBytes + ' B');
let applied = 0;
for (const f of FILES) for (let i = 0; i < data[f].syms.length; i++) {
  const key = f + ':' + i;
  if (deSyms.has(key) && !reverted.has(key)) applied++;
}
console.log('Deutsch aktiv: ' + applied + ' Eintraege');
for (const f of FILES) {
  const avail = data[f].budget - (data[f].bank + data[f].tsize);
  console.log(f + ': ' + res.sizes[f] + ' / ' + avail + ' B  (' + (avail - res.sizes[f]) + ' frei)');
}

// --- Banken schreiben ---
const newBanks = {};
for (const f of FILES) {
  const { B, bank, tsize, ngroups } = data[f];
  const nb = Buffer.from(B);
  let o = bank + tsize;
  const ends = [];
  for (let g = 0; g < ngroups; g++) {
    for (let i = 0; i < 256; i++) {
      const c = res.chunks[f][g * 256 + i];
      nb[o] = c.length;
      c.copy(nb, o + 1);
      o += 1 + c.length;
    }
    ends.push(o - bank);
  }
  for (let g = 0; g < ngroups; g++) nb.writeUInt16BE(ends[g], bank + 2 + g * 2);
  newBanks[f] = nb;
}

// --- Track patchen ---
const track = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const out = Buffer.from(track);
const fsm = D.fs;
const writeFile = (name, buf) => {
  const f = fsm.lookup(name);
  if (buf.length !== f.size) throw new Error('Groesse weicht ab: ' + name);
  for (let i = 0; i < f.size; i++) {
    const lba = f.extent + Math.floor(i / 2048);
    out[lba * 2352 + 16 + (i % 2048)] = buf[i];
  }
};
writeFile('D_SAVIOR/PROGRAM.004', res.prog);
for (const f of FILES) writeFile('D_SAVIOR/PROGRAM.' + f, newBanks[f]);
const outPath = path.join(ROOT, '_work', 'de_track1.bin');
fs.writeFileSync(outPath, out);
console.log('Track geschrieben: ' + outPath);
