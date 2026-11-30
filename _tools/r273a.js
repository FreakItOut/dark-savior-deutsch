// r273a.js — alle Save States nach dem Item-Text durchsuchen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');

const DIR = 'C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro';
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = EU.readFile('D_SAVIOR/PROGRAM.004');
const k = makeCodec(P4, Buffer.alloc(0));
const cache = new Map();
function codesFor(ctx) { if (!cache.has(ctx)) cache.set(ctx, k.treeCodes(ctx)); return cache.get(ctx); }
function bitsFor(text, ctx0) {
  const bits = []; let ctx = ctx0;
  for (const ch of text) {
    const m = codesFor(ctx); const c = m && m.get(ch.charCodeAt(0) & 0xFF);
    if (!c) return null;
    for (const b of c) bits.push(b);
    ctx = ch.charCodeAt(0) & 0xFF;
  }
  return bits;
}
function searchBits(buf, bits) {
  const hits = [];
  for (let s = 0; s < 8 && hits.length < 3; s++) {
    const total = s + bits.length, nb = Math.ceil(total / 8);
    for (let a = 0; a + nb < buf.length; a++) {
      let ok = true;
      for (let i = 0; i < total; i++) if (((buf[a + ((s + i) >> 3)] >> (7 - ((s + i) & 7))) & 1) !== bits[i]) { ok = false; break; }
      if (ok) { hits.push(a); break; }
    }
  }
  return hits;
}
const tests = [['ysterious', 0x4D], ['lue Rose', 0x42], ['n Lavian', 0x69]];
const files = fs.readdirSync(DIR).filter((f) => f.toLowerCase().endsWith('.yss'));
for (const name of files) {
  const b = fs.readFileSync(path.join(DIR, name));
  let off = 0x14, blocks = {};
  for (let i = 0; i < 40 && off + 12 <= b.length; i++) {
    const id = b.slice(off, off + 4).toString('latin1');
    const size = b.readUInt32LE(off + 8);
    if (!/^[ -~]{4}$/.test(id) || size > b.length) break;
    blocks[id] = b.slice(off + 12, off + 12 + size);
    off += 12 + size;
  }
  const othr = blocks['OTHR'] || Buffer.alloc(0);
  const cs2 = blocks['CS2 '] || Buffer.alloc(0);
  const sw = Buffer.from(othr);
  for (let i = 0; i + 1 < sw.length; i += 2) { const t = sw[i]; sw[i] = sw[i + 1]; sw[i + 1] = t; }
  const res = [];
  for (const [tag, buf] of [['othr', othr], ['othrSw', sw], ['cs2', cs2]]) {
    for (const n of ['Rose', 'Mysterious', 'Blue']) {
      if (buf.indexOf(Buffer.from(n, 'latin1')) >= 0) res.push(tag + ':ASCII ' + n);
    }
    for (const [t, ctx] of tests) {
      const bits = bitsFor(t, ctx);
      if (!bits) continue;
      const h = searchBits(buf, bits);
      if (h.length) res.push(tag + ':HF ' + t + ' @0x' + h[0].toString(16));
    }
  }
  console.log(name + ' (' + b.length + ')  ' + (res.length ? res.join(' | ') : 'nichts'));
}
