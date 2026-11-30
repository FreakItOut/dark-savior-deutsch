// ssblocks.js — Die YSS-Block-Struktur parsen: die RAM-Regionen im Save-State mappen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');

function tag(off) { return ss.slice(off, off + 4).toString('latin1'); }
function u32(off) { return ss.readUInt32LE(off); }

console.log('Kopf: YSS-Layout verstehen');
console.log('  magic: ' + ss.slice(0, 4).toString('latin1'));
console.log('  @4:  ' + u32(4) + ' (version?)');
console.log('  @8:  0x' + u32(8).toString(16) + ' = ' + u32(8) + ' (die Gesamt-Daten-Groesse?)');
console.log('  @12: ' + u32(12));
console.log('  @16: 0x' + u32(16).toString(16) + ' = ' + u32(16) + ' (die File-Groesse?)');
console.log('  File: ' + ss.length);

// Der Block-Scan ab Offset 20: [4-B-Tag][4-B-Groesse][Daten]
console.log('\nDie Block-Liste:');
let off = 20;
const blocks = [];
while (off + 8 <= ss.length && blocks.length < 40) {
  const t = tag(off);
  // Der Tag = ASCII-Pruefung
  const isTag = [...Buffer.from(t)].every(c => (c >= 0x41 && c <= 0x5a) || (c >= 0x30 && c <= 0x39) || c === 0x20);
  const size = u32(off + 4);
  if (isTag && size > 0 && off + 8 + size <= ss.length + 16) {
    blocks.push({ off, tag: t, size, data: off + 8 });
    console.log('  @0x' + off.toString(16) + ' tag="' + t + '" size=' + size + ' (0x' + size.toString(16) + ') data@0x' + (off + 8).toString(16));
    off = off + 8 + size;
  } else {
    console.log('  @0x' + off.toString(16) + ' KEIN Block-Tag: "' + t + '" size=' + size);
    console.log('  Hex: ' + [...ss.slice(off, off + 32)].map(v => v.toString(16).padStart(2, '0')).join(' '));
    break;
  }
}

// Die 0FONT-Directory-Signatur in jedem Block suchen
const SIG = Buffer.from([0x44, 0x56, 0x68, 0x7a, 0x8c, 0x9e, 0xb0, 0xc2]);
console.log('\nDie 0FONT-Directory-Signatur (44 56 68 7a 8c 9e b0 c2) pro Block:');
for (const b of blocks) {
  const d = ss.slice(b.data, Math.min(b.data + b.size, ss.length));
  const idx = d.indexOf(SIG);
  if (idx >= 0) {
    const fileOff = b.data + idx;
    console.log('  ' + b.tag + ': @File-0x' + fileOff.toString(16) + ' = Block-Offset +0x' + idx.toString(16));
    // Wenn der Block = der Work-RAM: die Saturn-Adresse berechnen!
    console.log('    -> Wenn ' + b.tag + ' = WorkRAM: die Saturn-Adresse = Basis + 0x' + idx.toString(16));
  }
}
