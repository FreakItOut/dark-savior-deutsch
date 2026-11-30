// r768a.js — '\'-Glyphen (Diagonale) in 0BOOT / 506 suchen -> Font-Basis
const fs = require('fs');
const [file] = [process.argv[2]];
const d = fs.readFileSync(file);
function rows(o, w, h) {
  const r = [];
  for (let y = 0; y < h; y++) { const a = []; for (let x = 0; x < w; x++) { const bit = y * w + x; a.push((d[o + (bit >> 3)] >> (7 - (bit & 7))) & 1); } r.push(a); }
  return r;
}
function diagonal(g, w, h) {
  // genau ein Pixel pro Zeile, x steigt monoton, Gesamtbreite >= h/3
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
    const dx = xs[i][1] - xs[i - 1][1];
    if (dx < 0 || dx > 1) return false;
  }
  const span = xs[xs.length - 1][1] - xs[0][1];
  return span >= Math.floor(h / 3);
}
for (const [w, h, G] of [[8, 12, 12], [8, 15, 15], [8, 16, 16]]) {
  const hits = [];
  for (let o = 0; o + G * 0x60 < d.length; o++) {
    if (diagonal(rows(o, w, h), w, h)) hits.push(o);
  }
  console.log(file + ' ' + w + 'x' + h + ' Diagonalen: ' + hits.length);
  // Basis = o - (0x5C-0x21)*G pruefen
  for (const o of hits.slice(0, 20)) {
    const base = o - (0x5c - 0x21) * G;
    if (base >= 0) {
      const sp = rows(base, w, h);
      const inkSp = sp.flat().reduce((a, b) => a + b, 0);
      console.log('  \\ @0x' + o.toString(16) + ' -> Basis 0x' + base.toString(16) + ' (space-ink=' + inkSp + ')');
    } else console.log('  \\ @0x' + o.toString(16) + ' (Basis negativ)');
  }
}
