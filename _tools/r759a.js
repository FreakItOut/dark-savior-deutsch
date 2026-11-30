// r759a.js — menu.yss: Bloecke robust finden (name,u32 ver,u32 size)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
const out = [];
for (let o = 0; o + 12 <= ss.length; o++) {
  const name = ss.slice(o, o + 4).toString('latin1');
  if (!/^[A-Za-z0-9 _-]{4}$/.test(name)) continue;
  const ver = ss.readUInt32BE(o + 4);
  if (ver !== 1) continue;
  const size = ss.readUInt32BE(o + 8);
  if (size < 0x100 || size > ss.length - o - 12) continue;
  out.push({ name, size, at: o + 12, hdr: o });
}
console.log('Kandidaten:', out.length);
for (const b of out) console.log(b.name + '  size=0x' + b.size.toString(16).padStart(6, '0') + '  hdr=0x' + b.hdr.toString(16) + '  data=0x' + b.at.toString(16) + '  end=0x' + (b.at + b.size).toString(16));
