// ssbufdump.js — Der Dialog-Puffer @WRAM-H 0xD1B00: beide States, Hex+ASCII+Diff
const fs = require('fs');
function load(p) {
  const ss = fs.readFileSync(p);
  const u32 = o => ss.readUInt32LE(o);
  const blocks = [];
  let off = 20;
  while (off + 12 <= ss.length) {
    const tag = ss.slice(off, off + 4).toString('latin1');
    const ver = u32(off + 4), size = u32(off + 8);
    if (size === 0 || size > 0x900000 || off + 12 + size > ss.length) break;
    blocks.push({ tag, data: off + 12 });
    off += 12 + size;
  }
  const OTHR = blocks.find(b => b.tag === 'OTHR');
  return { ss, W: OTHR.data + 0x10000 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');

// 1) Die Overview: 0xD1A00-0xD2C80, nur die nicht-leeren Zeilen
console.log('=== Die Overview 0xD1A00-0xD2C80 (A=ASCII, |, B=ASCII, dann der Diff-Marker) ===');
for (let o = 0xD1A00; o < 0xD2C80; o += 16) {
  let a1 = '', a2 = '', m = '', nz = 0;
  for (let k = o; k < o + 16; k++) {
    const b1 = A.ss[A.W + k], b2 = B.ss[B.W + k];
    if (b1 || b2) nz++;
    a1 += (b1 >= 32 && b1 < 127) ? String.fromCharCode(b1) : '.';
    a2 += (b2 >= 32 && b2 < 127) ? String.fromCharCode(b2) : '.';
    m += b1 === b2 ? '.' : '#';
  }
  if (nz > 0) console.log(o.toString(16) + ' ' + a1 + '|' + a2 + ' ' + m);
}

// 2) Die 6 Zeilen-Starts (die Line-Table-Offsets), je 48 B hex von State A
const LINES = [0x6EA, 0x872, 0xA16, 0xBD6, 0xCAE, 0xDAA];
console.log('\n=== Die 6 Zeilen-Starts (State A, hex 48 B) ===');
for (const lo of LINES) {
  const o = 0xD1B00 + lo;
  let h = '', a = '';
  for (let k = o; k < o + 48; k++) {
    const b = A.ss[A.W + k];
    h += b.toString(16).padStart(2, '0') + ' ';
    a += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.';
  }
  console.log('+' + lo.toString(16) + ' @0x' + o.toString(16) + ': ' + a);
  console.log('  ' + h);
}

// 3) Der Puffer-Header 0xD1B00-0xD1BEA (State A, hex)
console.log('\n=== Der Header 0xD1B00-0xD1BEA (State A) ===');
for (let o = 0xD1B00; o < 0xD1BEA; o += 16) {
  let h = '';
  for (let k = o; k < Math.min(o + 16, 0xD1BEA); k++) h += A.ss[A.W + k].toString(16).padStart(2, '0') + ' ';
  console.log('0x' + o.toString(16) + ': ' + h);
}

// 4) Die ASCII-Runs >= 6 im Bereich 0xD0000-0xD4000 (beide States)
function runs(W, ss, label) {
  console.log('\n=== Die ASCII-Runs >=6 (0xD0000-0xD4000, ' + label + ') ===');
  let cur = '', start = 0;
  for (let o = 0xD0000; o < 0xD4000; o++) {
    const b = ss[W + o];
    if (b >= 32 && b < 127) { if (!cur) start = o; cur += String.fromCharCode(b); }
    else { if (cur.length >= 6) console.log('0x' + start.toString(16) + ': ' + cur); cur = ''; }
  }
}
runs(A.W, A.ss, 'A');
runs(B.W, B.ss, 'B');
