// r161f.js — VDP1-Framebuffer aus dem Save-State rendern
const fs = require('fs');
const zlib = require('zlib');
const dir = 'C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/';
const files = fs.readdirSync(dir).filter(f => f.toLowerCase().endsWith('.yss')).sort();
const ss = fs.readFileSync(dir + files[files.length - 1]);
const u32 = o => ss.readUInt32LE(o);
const blocks = []; let off = 20;
while (off + 12 <= ss.length) {
  const tag = ss.slice(off, off + 4).toString('latin1');
  const ver = u32(off + 4), size = u32(off + 8);
  if (size === 0 || size > 0x1400000 || off + 12 + size > ss.length) break;
  blocks.push({ tag, ver, data: off + 12, size }); off += 12 + size;
}
console.log('Bloecke:');
for (const b of blocks) console.log('  ' + b.tag + ' ver=' + b.ver + ' size=' + b.size + ' (0x' + b.size.toString(16) + ') data@0x' + b.data.toString(16));

let tab = null;
function crc32(buf) { if (!tab) { tab = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tab[n] = c; } } let c = -1; for (let i = 0; i < buf.length; i++) c = tab[(c ^ buf[i]) & 255] ^ (c >>> 8); return c ^ -1; }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, 'latin1'), data]); const cr = Buffer.alloc(4); cr.writeUInt32BE(crc32(td) >>> 0); return Buffer.concat([len, td, cr]); }
function pngRGB(path, w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
const v1 = blocks.find(b => b.tag === 'VDP1');
const V1 = ss.slice(v1.data, v1.data + v1.size);
console.log('VDP1-Block: ' + V1.length + ' B');
// Standard: VDP1-VRAM 512 KB; Framebuffer 512x256 16bpp = 256 KB
function render16(path, base, swap) {
  const W = 512, H = 256;
  const rgb = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = base + (y * W + x) * 2;
    if (o + 1 >= V1.length) continue;
    let v = swap ? ((V1[o] << 8) | V1[o + 1]) : ((V1[o + 1] << 8) | V1[o]);
    const r = (v & 0x1F) << 3, g = ((v >> 5) & 0x1F) << 3, b = ((v >> 10) & 0x1F) << 3;
    const i = (y * W + x) * 3;
    rgb[i] = r; rgb[i + 1] = g; rgb[i + 2] = b;
  }
  pngRGB(path, W, H, rgb);
  console.log('  -> ' + path);
}
render16('_work/vdp1_fb_lo_swap.png', 0, true);
render16('_work/vdp1_fb_lo_noswap.png', 0, false);
render16('_work/vdp1_fb_hi_swap.png', 0x40000, true);
render16('_work/vdp1_fb_hi_noswap.png', 0x40000, false);
