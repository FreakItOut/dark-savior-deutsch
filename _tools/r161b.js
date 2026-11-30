// r161b.js — Der Typewriter-Strukturbereich 0x0600BE80-0x0600C000 im State-Dump
const fs = require('fs');
const dir = 'C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/';
const files = fs.readdirSync(dir).filter(f => f.toLowerCase().endsWith('.yss')).sort();
console.log('States: ' + files.join(', '));
function load(f) {
  const ss = fs.readFileSync(dir + f);
  const u32 = o => ss.readUInt32LE(o);
  const blocks = []; let off = 20;
  while (off + 12 <= ss.length) {
    const tag = ss.slice(off, off + 4).toString('latin1');
    const size = u32(off + 8);
    if (size === 0 || size > 0x900000 || off + 12 + size > ss.length) break;
    blocks.push({ tag, data: off + 12 }); off += 12 + size;
  }
  const O = blocks.find(b => b.tag === 'OTHR');
  return { ss, WH: O.data + 0x10000, WL: O.data + 0x110000 };
}
// Speicher-Wort = (dump[o+1]<<8)|dump[o] ; Speicher-u32 = hi-Wort zuerst
function mem16(A, o) { return ((A.ss[A.WH + o + 1] << 8) | A.ss[A.WH + o]) >>> 0; }
function mem32(A, o) { return (((mem16(A, o) << 16) | mem16(A, o + 2)) >>> 0); }
function dumpRegion(A, from, to, label) {
  console.log('=== ' + label + ' 0x' + from.toString(16) + '-0x' + to.toString(16) + ' (2 Byte/Zelle) ===');
  for (let o = from; o < to; o += 16) {
    let h = '', a = '', w = '';
    for (let k = o; k < o + 16; k += 2) {
      const v = mem16(A, k);
      h += (v >> 8).toString(16).padStart(2, '0') + (v & 255).toString(16).padStart(2, '0') + ' ';
      w += v.toString(16).padStart(4, '0') + ' ';
      const lo = v & 255, hi = v >> 8;
      a += (lo >= 32 && lo < 127) ? String.fromCharCode(lo) : '.';
      a += (hi >= 32 && hi < 127) ? String.fromCharCode(hi) : '.';
    }
    console.log('  0x' + o.toString(16).padStart(5, '0') + ': ' + h + '| ' + a);
  }
}
const A3 = load(files[files.length - 1]);
console.log('--- gewaehlter State: ' + files[files.length - 1] + ' ---');
dumpRegion(A3, 0xBE00, 0xC000, 'WRAM-H');

// Diff zwischen erstem und letztem State in diesem Bereich
const A1 = load(files[0]);
console.log('=== Diff-State1 vs StateN im Bereich 0xBE00-0xC000 ===');
for (let o = 0xBE00; o < 0xC000; o += 2) {
  const a = mem16(A1, o), b = mem16(A3, o);
  if (a !== b) console.log('  0x' + o.toString(16) + ': 0x' + a.toString(16).padStart(4, '0') + ' -> 0x' + b.toString(16).padStart(4, '0'));
}
