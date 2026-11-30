// r421a.js — Buchblock gegen gaengige LZ-Varianten testen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const d = F.readFile('D_SAVIOR/PROGRAM.496');
const A = 0x2ae90;
function printStats(tag, out) {
  if (!out || !out.length) { console.log(tag + ': leer'); return; }
  let ascii = 0;
  for (const b of out) if ((b >= 0x20 && b < 0x7f) || b === 0x0a || b === 0x0d) ascii++;
  const ratio = ascii / out.length;
  let sample = '';
  for (let i = 0; i < Math.min(48, out.length); i++) sample += (out[i] >= 32 && out[i] < 127) ? String.fromCharCode(out[i]) : '.';
  console.log(tag + ': ' + out.length + ' B, ASCII ' + (100 * ratio).toFixed(1) + '%  "' + sample + '"');
}
// A) Okumura LZSS (Literale bei Bit=1), 12-Bit-Offset / 4-Bit-Laenge
function lzss12(buf, start, verbose) {
  const out = [];
  let p = start;
  let flags = 0, bits = 0;
  for (;;) {
    if (bits === 0) { flags = buf[p++]; bits = 8; if (p >= buf.length) break; }
    const lit = (flags & 0x80) !== 0; flags = (flags << 1) & 0xff; bits--;
    if (lit) { const b = buf[p++]; out.push(b); if (out.length > 65536) break; }
    else {
      const b0 = buf[p++], b1 = buf[p++];
      let off = ((b0 & 0x0f) << 8) | b1;
      let len = (b0 >> 4) + 3;
      if (off === 0) { console.log('  (lzss: off=0 bei ' + p.toString(16) + ')'); break; }
      for (let i = 0; i < len; i++) out.push(out[out.length - off] || 0);
      if (out.length > 65536) break;
    }
    if (p >= buf.length) break;
  }
  return Buffer.from(out);
}
printStats('LZSS-12/4 (Bit=1 literal)', lzss12(d, A));

// B) Variante: Bit=1 = Referenz
function lzss12inv(buf, start) {
  const out = [];
  let p = start, flags = 0, bits = 0;
  for (; p < buf.length;) {
    if (bits === 0) { flags = buf[p++]; bits = 8; }
    const ref = (flags & 0x80) !== 0; flags = (flags << 1) & 0xff; bits--;
    if (!ref) { out.push(buf[p++]); }
    else {
      const b0 = buf[p++], b1 = buf[p++];
      const off = ((b0 & 0x0f) << 8) | b1;
      const len = (b0 >> 4) + 3;
      if (!off) break;
      for (let i = 0; i < len; i++) out.push(out[out.length - off] || 0);
    }
    if (out.length > 65536) break;
  }
  return Buffer.from(out);
}
printStats('LZSS-12/4 (Bit=1 Referenz)', lzss12inv(d, A));

// C) GBA-BIOS-LZ77 (0x10-Header, Flags mit 0x80)
function gbaLZ(buf, start) {
  const out = [];
  let p = start;
  let size = buf.readUInt32LE ? buf.readUInt32LE(p) : 0;
  p += 4;
  for (; p < buf.length && out.length < 65536;) {
    let flags = buf[p++];
    for (let i = 0; i < 8 && p < buf.length; i++) {
      if (flags & 0x80) { out.push(buf[p++]); }
      else {
        const b0 = buf[p++], b1 = buf[p++];
        const len = (b0 >> 4) + 3, off = (((b0 & 0x0f) << 8) | b1) + 1;
        for (let k = 0; k < len; k++) out.push(out[out.length - off] || 0);
      }
      flags = (flags << 1) & 0xff;
      if (out.length > 65536) break;
    }
  }
  return Buffer.from(out);
}
printStats('GBA-LZ77', gbaLZ(d, A));

// D) RLE: 0x00-basiert
function rle0(buf, start) {
  const out = [];
  for (let p = start; p < buf.length && out.length < 65536;) {
    const b = buf[p++];
    if (b !== 0) { out.push(b); continue; }
    const n = buf[p++];
    if (!n) { out.push(0); continue; }
    const v = buf[p++];
    for (let i = 0; i < n; i++) out.push(v);
  }
  return Buffer.from(out);
}
printStats('RLE-0', rle0(d, A));
