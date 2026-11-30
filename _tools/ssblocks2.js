// ssblocks2.js — Die YSS-Block-Kette lösen: die Speicher-Regionen mappen
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const u32 = o => ss.readUInt32LE(o);

// Die Hex-Dumps der Schlüsselstellen
function dump(off, n, label) {
  console.log('\n' + label + ' @0x' + off.toString(16) + ':');
  for (let o = off; o < off + n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16 && k < ss.length; k++) {
      h += ss[k].toString(16).padStart(2, '0') + ' ';
      a += (ss[k] >= 32 && ss[k] < 127) ? String.fromCharCode(ss[k]) : '.';
    }
    console.log('  ' + o.toString(16).padStart(6) + ': ' + h + ' ' + a);
  }
}
dump(0x14, 64, 'Der Block-Bereich nach dem Header');
dump(0x7e180, 0x40, 'Die hypothetische Blockgrenze 0x30+0x7e169');

// Die Block-Kette: Format-Hypothese [tag(4)][size(4)][data(size)]
// und Alternative [tag(4)][id(4)][size(4)][data]
function tryChain(start, idSize) {
  const blocks = [];
  let off = start;
  while (off + 8 + idSize <= ss.length + 8) {
    const tagBytes = ss.slice(off, off + 4);
    const t = tagBytes.toString('latin1');
    const id = idSize ? u32(off + 4) : null;
    const size = u32(off + 4 + idSize);
    if (size === 0 || size > 0x900000) return { ok: false, blocks, reason: 'bad size ' + size + ' @0x' + off.toString(16) };
    const dataOff = off + 8 + idSize;
    if (dataOff + size > ss.length) return { ok: false, blocks, reason: 'EOF overrun @0x' + off.toString(16) };
    blocks.push({ off, tag: t, id, size, dataOff });
    off = dataOff + size;
    if (off === ss.length) return { ok: true, blocks };
  }
  return { ok: false, blocks, reason: 'chain ended @0x' + off.toString(16) };
}

for (const [label, start, idSize] of [['[tag][size]', 0x14, 0], ['[tag][id][size]', 0x14, 4]]) {
  const r = tryChain(start, idSize);
  console.log('\n=== Die Kette ' + label + ' ab 0x' + start.toString(16) + ': ' + (r.ok ? 'VOLLSTÄNDIG!' : 'FEHLGESCHLAGEN: ' + r.reason));
  for (const b of r.blocks.slice(0, 30)) {
    console.log('  @0x' + b.off.toString(16) + ' tag="' + b.tag + '" size=' + b.size + ' (0x' + b.size.toString(16) + ') data@0x' + b.dataOff.toString(16));
  }
}
