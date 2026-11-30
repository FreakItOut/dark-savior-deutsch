// r160h.js — Textsignatur-Scan ueber alle Script-Dateien (505..517)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FILES = ['505', '506', '507', '508', '509', '514', '515', '517'];

function ent(b, s, n) {
  const h = new Int32Array(256); const e = Math.min(b.length, s + n);
  for (let i = s; i < e; i++) h[b[i]]++;
  const t = e - s; let H = 0;
  for (let i = 0; i < 256; i++) if (h[i]) { const p = h[i] / t; H -= p * Math.log2(p); }
  return H;
}
const OK = new Uint8Array(256);
for (const c of [0x20, 0x2e, 0x2c, 0x27, 0x21, 0x3f, 0x2d, 0x3a, 0x22]) OK[c] = 1;
for (let c = 0x41; c <= 0x5a; c++) OK[c] = 1;
for (let c = 0x61; c <= 0x7a; c++) OK[c] = 1;

for (const f of FILES) {
  let b; try { b = EU.readFile('D_SAVIOR/PROGRAM.' + f); } catch (e) { console.log(f + ': FEHLT'); continue; }
  console.log('=== PROGRAM.' + f + '  ' + b.length + ' B  H=' + ent(b, 0, b.length).toFixed(3) + ' ===');
  // Kopf
  let h = ''; for (let i = 0; i < 0x30; i++) h += b[i].toString(16).padStart(2, '0') + ' ';
  console.log('  Kopf: ' + h);
  // ASCII-Runs >= 8
  let run = '', st = 0, cnt = 0; const ex = [];
  for (let i = 0; i <= b.length; i++) {
    const c = i < b.length ? b[i] : 0;
    if (OK[c] && c >= 0x20) { if (!run) st = i; run += String.fromCharCode(c); }
    else { if (run.length >= 8) { cnt++; if (ex.length < 6) ex.push('0x' + st.toString(16) + ':' + run.slice(0, 60)); } run = ''; }
  }
  console.log('  ASCII-Runs>=8: ' + cnt + (ex.length ? '\n    ' + ex.join('\n    ') : ''));
  // bester Einzel-XOR: Textscore
  let best = { k: -1, sc: 0 };
  for (let k = 0; k < 256; k++) {
    let s = 0; const N = Math.min(b.length, 4096);
    for (let i = 0; i < N; i++) if (OK[b[i] ^ k]) s++;
    if (s > best.sc) best = { k, sc: s / N };
  }
  console.log('  bester Einzel-XOR k=0x' + best.k.toString(16) + ' Textscore=' + best.sc.toFixed(3));
  // Fenster-Scan (1 KB) fuer k=0 und k=best
  for (const k of [0, best.k]) {
    let win = [];
    for (let o = 0; o + 1024 <= b.length; o += 1024) {
      let s = 0; for (let i = 0; i < 1024; i++) if (OK[b[o + i] ^ k]) s++;
      if (s / 1024 > 0.72) win.push('0x' + o.toString(16) + ':' + (s / 1024).toFixed(2));
    }
    console.log('  k=0x' + k.toString(16) + ' textverdaechtige 1K-Fenster(>72%): ' + (win.length ? win.slice(0, 12).join(' ') + (win.length > 12 ? ' ...(+' + (win.length - 12) + ')' : '') : '-'));
  }
}
