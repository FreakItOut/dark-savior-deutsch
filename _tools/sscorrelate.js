// sscorrelate.js — Die Textur-Saeulenprofile vs ALLE Screenshots: Layout + Text-Identitaet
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
const BASE = 0x51400, REGION = 0x1400;

// Die Textur-Profilen fuer die Breiten-Hypothesen (die Zeile 1 = die ersten 14 Bitmap-Zeilen)
function texProfile(W, rowH) {
  const bpr = W / 2, rows = Math.min(14, Math.floor(REGION / bpr));
  const prof = new Array(W).fill(0);
  for (let y = 0; y < rows; y++) for (let x = 0; x < W; x++) {
    const b = A.ss[A.V1VRAM + BASE + y * bpr + (x >> 1)];
    const n = (x & 1) ? (b & 0xF) : (b >> 4);
    if (n >= 1 && n <= 13) prof[x]++;
  }
  return { prof, rows, W };
}

// Die Korrelation mit dem Shift
function corr(a, b) {
  const n = Math.min(a.length, b.length);
  let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
  for (let i = 0; i < n; i++) { sa += a[i]; sb += b[i]; saa += a[i] * a[i]; sbb += b[i] * b[i]; sab += a[i] * b[i]; }
  const da = saa - sa * sa / n, db = sbb - sb * sb / n;
  if (da <= 0 || db <= 0) return 0;
  return (sab - sa * sb / n) / Math.sqrt(da * db);
}

const dir = 'C:/Users/FreakItOut/Pictures/Screenshots/';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.bmp'));

// Die Band-Extraktion: die y-Baender 372-448 (die Zeilen 1-2 bei 1408)
function shotProfile(f, W, scale, y0, rows) {
  const buf = fs.readFileSync(dir + f);
  const w = buf.readUInt32LE(18), h = Math.abs(buf.readInt32LE(22));
  const off = buf.readUInt32LE(10);
  const bpl = Math.floor((w * 3 + 3) / 4) * 4;
  const prof = new Array(W).fill(0);
  for (let x = 0; x < W; x++) {
    let c = 0;
    for (let y = 0; y < rows; y++) {
      const sy = y0 + Math.floor(y * scale / 1); // scale = die 1408-px pro Textur-px
      for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
        const sx = x * scale + dx;
        if (sx >= w || sy + dy >= h) continue;
        const o = off + (h - 1 - sy - dy) * bpl + sx * 3;
        const l = (buf[o + 2] + buf[o + 1] + buf[o]) / 3;
        if (l >= 190) { c++; break; }
      }
    }
    prof[x] = c;
  }
  return prof;
}

// Der Test: W=352, scale=4 (die Textur = das Viertel des Screenshots); W=704, scale=2
console.log('=== Die Korrelation: die Textur-Zeile 1 vs die Screenshot-Zeile 1 (der beste Shift) ===');
const hyps = [[352, 4, 376, 14], [704, 2, 376, 14], [352, 4, 416, 14], [704, 2, 416, 14]];
const results = [];
for (const [W, scale, y0, rows] of hyps) {
  const tp = texProfile(W, rows);
  if (tp.rows < rows) continue;
  for (const f of files) {
    const sp = shotProfile(f, W, scale, y0, rows);
    let best = 0;
    for (let sh = -24; sh <= 24; sh += 2) {
      const a = tp.prof.slice(Math.max(0, sh), Math.min(W, W + sh));
      const b = sp.slice(Math.max(0, -sh), Math.min(W, W - sh));
      const r = corr(a, b);
      if (r > best) best = r;
    }
    results.push([W, y0, f, best]);
  }
}
results.sort((a, b) => b[3] - a[3]);
for (const [W, y0, f, r] of results.slice(0, 20)) console.log('W=' + W + ' y=' + y0 + '  r=' + r.toFixed(3) + '  ' + f);
