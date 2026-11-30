// r765a.js — menu.yss: PROGRAM.506-Stringtabelle im WRAM-H lesen -> welcher Build?
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
const OTHR = 0x248d1a, H = 0x10000;
const base = OTHR + H + 0x54d04 - 0x30000;   // WRAM-H Offset 0x54D04
function dec(buf, sw) {
  let p = base, out = [];
  for (let i = 0; i < 60; i++) {
    const rd = (o) => sw ? (buf[o] << 8) | buf[o + 1] : (buf[o + 1] << 8) | buf[o];
    const L = rd(p);
    if (L === 0xffff || L < 2 || L > 400) { out.push('STOP L=0x' + L.toString(16)); break; }
    let s = '';
    for (let k = 0; k < L; k += 2) { const c = rd(p + 2 + k); s += (c >= 32 && c < 127) ? String.fromCharCode(c) : '[' + c.toString(16) + ']'; }
    out.push(s);
    p += 2 + L + 2;
  }
  return out;
}
for (const sw of [true, false]) {
  console.log('--- ' + (sw ? 'byte-swapped' : 'raw'));
  const o = dec(ss, sw);
  console.log('Eintraege:', o.length);
  for (const i of [0, 5, 6, 10, 31, 59]) if (o[i] !== undefined) console.log(i + ': ' + JSON.stringify(o[i]));
  if (o[6] && /L/.test(o[6])) console.log('  -> Hinweis: ' + JSON.stringify(o[6]) + '  hex=' + ss.slice(base + 14, base + 14 + 16).toString('hex'));
}
