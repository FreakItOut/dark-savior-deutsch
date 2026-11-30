// r728a.js — YabaSanshiro-State: Blockliste (name,u32 ver,u32 size) + Bloecke extrahieren
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
let o = 0x14;
const blocks = [];
while (o + 12 <= ss.length) {
  const name = ss.slice(o, o + 4).toString('latin1');
  if (!/^[A-Za-z0-9 _-]{4}$/.test(name)) { console.log('Stop bei 0x' + o.toString(16) + ' name=' + JSON.stringify(name)); break; }
  const ver = ss.readUInt32BE(o + 4);
  const size = ss.readUInt32BE(o + 8);
  if (size > ss.length - o - 12) { console.log('Stop(size) bei 0x' + o.toString(16) + ' ' + name + ' size=0x' + size.toString(16)); break; }
  blocks.push({ name, ver, size, at: o + 12 });
  o += 12 + size;
}
console.log('Bloecke:', blocks.length, 'Ende 0x' + o.toString(16), 'Datei 0x' + ss.length.toString(16));
for (const b of blocks) console.log(b.name + '  ver=' + b.ver + '  size=0x' + b.size.toString(16) + ' (' + b.size + ')  @0x' + b.at.toString(16));
for (const b of blocks) fs.writeFileSync('_work/ss_' + b.name.trim() + '_' + b.at.toString(16) + '.bin', ss.slice(b.at, b.at + b.size));
