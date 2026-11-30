// sscorr2.js — Die KORREKTE Korrelation: Textur 352x28 (2 Zeilen) vs Screenshots im Massstab 2:1
const fs = require('fs');
function load(p) {
  const ss = fs.readFileSync(p);
  const u32 = o => ss.readUInt32LE(o);
  const blocks = [];
  let off = 20;
  while (off + 12 <= ss.length) {
    const tag = ss.slice(off, off + 4).toString('latin1');
    const ver = u32(off + 4), size = u32(off + 8);
    if (size === 0 || size > 0x900000 || off + 12 + size > ss.length) break;
    blocks.push({ tag, data: off + 12 });
    off += 12 + size;
  }
  const V1 = blocks.find(b => b.tag === 'VDP1');
  return { ss, V1VRAM: V1.data + 0x32 };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_002.yss');
const B = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');
const BASE = 0x51400;

// Die Textur-Zeile: 352 px breit, 14 Zeilen, stride 176 B
function texLine(state, row0) {
  const prof = new Array(352).fill(0);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 352; x++) {
    const b = state.ss[state.V1VRAM + BASE + (row0 + y) * 176 + (x >> 1)];
    const n = (x & 1) ? (b & 0xF) : (b >> 4);
    if (n >= 1 && n <= 13) prof[x]++;
  }
  return prof;
}
function corr(a, b) {
  const n = a.length;
  let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0, cnt = 0;
  for (let i = 0; i < n; i++) { sa += a[i]; sb += b[i]; saa += a[i] * a[i]; sbb += b[i] * b[i]; sab += a[i] * b[i]; cnt++; }
  const da = saa - sa * sa / cnt, db = sbb - sb * sb / cnt;
  if (da <= 0 || db <= 0) return 0;
  return (sab - sa * sb / cnt) / Math.sqrt(da * db);
}
const dir = 'C:/Users/FreakItOut/Pictures/Screenshots/';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.bmp'));

// Der Screenshot: der Band y0..y0+28 (14 Textur-Zeilen x 2), x 0-704 -> 352 Spalten
function shotLine(f, y0) {
  const buf = fs.readFileSync(dir + f);
  const w = buf.readUInt32LE(18), h = Math.abs(buf.readInt32LE(22));
  const off = buf.readUInt32LE(10);
  const bpl = Math.floor((w * 3 + 3) / 4) * 4;
  const prof = new Array(352).fill(0);
  for (let x = 0; x < 352; x++) {
    let c = 0;
    for (let y = 0; y < 28; y++) {
      const sy = y0 + y;
      if (sy >= h) break;
      const o = off + (h - 1 - sy) * bpl + (x * 2) * 3;
      const l = (buf[o + 2] + buf[o + 1] + buf[o]) / 3;
      if (l >= 185) c++;
    }
    prof[x] = c;
  }
  return prof;
}

const results = [];
for (const [label, state] of [['_002', A], ['_003', B]]) {
  for (const line of [0, 14]) {
    const tp = texLine(state, line);
    for (const f of files) {
      for (const y0 of [372, 376, 380, 412, 416, 420]) {
        const sp = shotLine(f, y0);
        let best = 0;
        for (let sh = -40; sh <= 40; sh += 4) {
          const a = [], b2 = [];
          for (let i = 0; i < 352; i++) {
            const j = i + sh;
            if (j >= 0 && j < 352) { a.push(tp[i]); b2.push(sp[j]); }
          }
          if (a.length < 250) continue;
          const r = corr(a, b2);
          if (r > best) best = r;
        }
        results.push([label, line, y0, f, best]);
      }
    }
  }
}
results.sort((a, b) => b[4] - a[4]);
console.log('=== Die Top-20-Korrelationen ===');
for (const [s, l, y, f, r] of results.slice(0, 20)) console.log(s + ' Zeile' + (l / 14 + 1) + ' y=' + y + '  r=' + r.toFixed(3) + '  ' + f);
