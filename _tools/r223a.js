// r223a.js — Item-Text per Huffman-Muster in allen Dateien suchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');

const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const codec = makeCodec(P4, Buffer.alloc(0));

// Codes je Kontext cachen
const codeCache = new Map();
function codesFor(ctx) {
  if (codeCache.has(ctx)) return codeCache.get(ctx);
  const m = codec.treeCodes(ctx);
  codeCache.set(ctx, m);
  return m;
}
function encodeBits(text, startCtx) {
  const bits = [];
  let ctx = startCtx;
  for (const ch of text) {
    const sym = ch.charCodeAt(0) & 0xFF;
    const m = codesFor(ctx);
    const c = m && m.get(sym);
    if (!c) return null;
    for (const b of c) bits.push(b);
    ctx = sym;
  }
  return bits;
}
function searchAll(needleBits) {
  const files = [];
  (function walk(entries, prefix) {
    for (const e of entries) {
      if (e.dir) { if (e.name !== '.' && e.name !== '..') walk(EU.readDir(e.extent), prefix + e.name + '/'); }
      else files.push(prefix + e.name);
    }
  })(EU.readDir(20), '');
  const hits = [];
  for (const name of files) {
    let d; try { d = EU.readFile(name); } catch (e) { continue; }
    if (d.length > 2 * 1024 * 1024) continue;      // grosse Archivdateien auslassen
    const n = needleBits.length;
    for (let off = 0; off + (n >> 3) + 1 < d.length; off++) {
      for (let sh = 0; sh < 8; sh++) {
        let ok = true;
        for (let k = 0; k < n; k++) {
          const bp = sh + k;
          const byte = d[off + (bp >> 3)];
          const bit = (byte >> (7 - (bp & 7))) & 1;
          if (bit !== needleBits[k]) { ok = false; break; }
        }
        if (ok) hits.push(name + ' @byte 0x' + off.toString(16) + ' shift ' + sh);
      }
    }
  }
  return hits;
}

const texts = ['Mysterious flower which only blooms in Lavian', 'flower which only blooms', 'Blue Rose'];
for (const t of texts) {
  let found = 0;
  for (let ctx = 0; ctx < 256 && found < 5; ctx++) {
    const bits = encodeBits(t, ctx);
    if (!bits) continue;
    const hits = searchAll(bits);
    if (hits.length) { found += hits.length; console.log('"' + t + '" (Startctx 0x' + ctx.toString(16) + '):\n  ' + hits.join('\n  ')); }
  }
  if (!found) console.log('"' + t + '": nicht gefunden');
}
