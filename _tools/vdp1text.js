// vdp1text.js — Das VDP1-VRAM: die Command-Liste = der gerenderte Dialog-Text!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');

// Der VDP1-Block: @0x107b8a tag, data @0x107b96, size 0xc0034
const VDP1 = 0x107b96;
const V1VRAM = VDP1;              // 512 KB VRAM
const V1FB = VDP1 + 0x80000;      // die Framebuffers (0x40000 = 2×256K? -> bis 0xc0000)
const V1REGS = VDP1 + 0xc0000;    // die Register (0x34 B)
console.log('VDP1: VRAM @0x' + V1VRAM.toString(16) + ', REGS @0x' + V1REGS.toString(16));

// Die VDP1-Register (die ersten 0x34 B)
console.log('\n=== Die VDP1-Register: ===');
let rh = '';
for (let k = V1REGS; k < V1REGS + 0x34; k++) rh += ss[k].toString(16).padStart(2, '0') + ' ';
console.log('  ' + rh);

// Das VDP1-VRAM: der Anfang (die Command-Table @0x00000000?)
function dump(off, n, label) {
  console.log('\n' + label + ' (VRAM+0x' + (off - V1VRAM).toString(16) + '):');
  for (let o = off; o < off + n; o += 16) {
    let h = '', a = '';
    for (let k = o; k < o + 16; k++) {
      h += ss[k].toString(16).padStart(2, '0') + ' ';
      a += (ss[k] >= 32 && ss[k] < 127) ? String.fromCharCode(ss[k]) : '.';
    }
    console.log('  ' + (o - V1VRAM).toString(16).padStart(6) + ': ' + h + ' ' + a);
  }
}
dump(V1VRAM, 0x100, 'Das VDP1-VRAM @0x0');

// Die Command-Struktur-Suche: die 32-B-Befehle mit CMDSRCA/CMDSIZE
// CMDCTRL@0 CMDLINK@2 CMDPMOD@4 CMDSRCA@6 CMDSIZE@8 CMDXA@0xC(LE32)
// Ein gültiger Command: CMDCTRL != 0xFFFF, CMDPMOD plausibel (0x0000-0x0x38), CMDSIZE > 0
console.log('\n=== Die Command-Scan (die 0x20-B-Kandidaten): ===');
let cmds = 0;
for (let off = 0; off + 0x20 <= 0x80000; off += 0x20) {
  const ctrl = ss[V1VRAM + off] | (ss[V1VRAM + off + 1] << 8);
  const pmod = ss[V1VRAM + off + 4] | (ss[V1VRAM + off + 5] << 8);
  const srca = ss[V1VRAM + off + 6] | (ss[V1VRAM + off + 7] << 8);
  const size = ss[V1VRAM + off + 8] | (ss[V1VRAM + off + 9] << 8);
  const cmd = ctrl & 0x7000; // der Command-Typ
  if (ctrl === 0x0000 && srca === 0) continue;
  if ((ctrl >> 12) > 7) continue;
  if (size === 0) continue;
  const xa = ss.readUInt32LE(V1VRAM + off + 0xc);
  const ya = ss.readUInt32LE(V1VRAM + off + 0x10);
  if (++cmds <= 40) {
    console.log('  @0x' + (off >> 5).toString(16).padStart(4, '0') + ' CMD=' + ((ctrl >> 12).toString(16)) + ' PMOD=' + pmod.toString(16).padStart(4, '0') + ' SRCA=' + srca.toString(16).padStart(4, '0') + ' SIZE=' + size.toString(16).padStart(4, '0') + ' XA=' + xa + ' YA=' + ya);
  }
}
console.log('Die Command-Kandidaten: ' + cmds);

// Die Framebuffer-Prüfung: der sichtbare FB = die Text-Pixel!
// Die FB = das 8bpp/16bpp-Frame = 352x224/240 = 78848/84480 B
dump(V1FB, 0x40, 'Das VDP1-FB @0x80000');
