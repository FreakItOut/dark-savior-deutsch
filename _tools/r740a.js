// r740a.js — Wo liegt im Menue-State eine ungepatchte Schrift (Backslash-Glyph 0x5C)?
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
const OTHR = 0x248d1a, OTHR_SIZE = 0x26282c;
const buf = ss.slice(OTHR, OTHR + OTHR_SIZE);
function swap(b) { const o = Buffer.from(b); for (let i = 0; i + 1 < o.length; i += 2) { const t = o[i]; o[i] = o[i + 1]; o[i + 1] = t; } return o; }
const pats = [
  ['8x12 bs', Buffer.from('00c0c0606030301818000000', 'hex')],
  ['8x15 bs', Buffer.from('808080404040202020101010000000', 'hex')],
  ['8x12 A ', Buffer.from('00c0c0d8e4c4c8d0e0000000000000', 'hex').slice(0, 12)],
  ['8x15 A ', Buffer.from('40c040405864424242645800000000000000003048', 'hex').slice(0, 15)],
];
for (const [tag, p] of pats) {
  for (const [tt, b] of [['raw', buf], ['sw', swap(buf)]]) {
    let q = 0; const hits = [];
    while ((q = b.indexOf(p, q)) >= 0) { hits.push(q); q++; }
    if (hits.length) console.log(tag + '/' + tt + ': ' + hits.map(h => '0x' + h.toString(16)).join(', '));
    else console.log(tag + '/' + tt + ': -');
  }
}
