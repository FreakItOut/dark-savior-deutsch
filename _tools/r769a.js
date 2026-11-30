// r769a.js — State: '\'-Diagonale (1px) suchen -> Basis + Space-Check
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/menu.yss');
function swap(b) { const o = Buffer.from(b); for (let i = 0; i + 1 < o.length; i += 2) { const t = o[i]; o[i] = o[i + 1]; o[i + 1] = t; } return o; }
function rows(d, o, w, h) {
  const r = [];
  for (let y = 0; y < h; y++) { const a = []; for (let x = 0; x < w; x++) { const bit = y * w + x; a.push((d[o + (bit >> 3)] >> (7 - (bit & 7))) & 1); } r.push(a); }
  return r;
}
function diagonal(g, w, h) {
  let cnt = 0, xs = [];
  for (let y = 0; y < h; y++) {
    let n = 0, x = -1;
    for (let xx = 0; xx < w; xx++) if (g[y][xx]) { n++; x = xx; }
    if (n === 0) continue;
    if (n !== 1) return false;
    cnt++; xs.push([y, x]);
  }
  if (cnt < h * 0.6) return false;
  for (let i = 1; i < xs.length; i++) {
    if (xs[i][0] !== xs[i - 1][0] + 1) return false;
    if (xs[i][1] - xs[i - 1][1] < 0 || xs[i][1] - xs[i - 1][1] > 1) return false;
  }
  return xs[xs.length - 1][1] - xs[0][1] >= Math.floor(h / 3);
}
function scan(d, tag) {
  for (const [w, h, G] of [[8, 12, 12], [8, 15, 15], [8, 16, 16]]) {
    const hits = [];
    for (let o = 0; o + G * 0x60 < d.length; o++) if (diagonal(rows(d, o, w, h), w, h)) hits.push(o);
    console.log(tag + ' ' + w + 'x' + h + ': ' + hits.length + ' Diagonalen');
    for (const o of hits.slice(0, 12)) {
      const base = o - (0x5c - 0x21) * G;
      if (base >= 0) {
        const ink = rows(d, base, w, h).flat().reduce((a, b) => a + b, 0);
        // Nachbar-Check: 0x41 'A' sollte Tinte haben
        const inkA = rows(d, base + (0x41 - 0x21) * G, w, h).flat().reduce((a, b) => a + b, 0);
        console.log('   \\ @0x' + o.toString(16) + ' Basis 0x' + base.toString(16) + ' space=' + ink + ' A=' + inkA);
      }
    }
  }
}
scan(ss, 'raw');
scan(swap(ss), 'sw');
