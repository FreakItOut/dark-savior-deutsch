// r271a.js — kleine, im Buch-Zustand geladene Overlays untersuchen
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const names = ['130', '131', '132', '133', '134', '135', '247', '248', '359', '313', '111', '113', '115', '120', '126', '129', '206', '233', '302', '320', '405', '440'];
for (const n of names) {
  const d = F.readFile('D_SAVIOR/PROGRAM.' + n);
  console.log('\n===== PROGRAM.' + n + '  ' + d.length + ' B');
  console.log('  head: ' + [...d.slice(0, 24)].map(x => x.toString(16).padStart(2, '0')).join(' '));
  // 8-Bit-Strings >= 5
  let s = '', st = 0, out = [];
  for (let i = 0; i < d.length; i++) {
    const b = d[i];
    if (b >= 32 && b < 127) { if (!s.length) st = i; s += String.fromCharCode(b); }
    else { if (s.length >= 5) out.push('0x' + st.toString(16) + ': ' + JSON.stringify(s)); s = ''; }
  }
  // 16-Bit (hi=0)
  let t = '', tt = 0, out16 = [];
  for (let i = 0; i + 1 < d.length; i += 2) {
    const hi = d[i], c = d[i + 1];
    if (hi === 0 && c >= 32 && c < 127) { if (!t.length) tt = i; t += String.fromCharCode(c); }
    else { if (t.length >= 5) out16.push('0x' + tt.toString(16) + ': ' + JSON.stringify(t)); t = ''; }
  }
  if (out.length) console.log('  8-Bit: ' + out.slice(0, 6).join(' | '));
  if (out16.length) console.log('  16-Bit: ' + out16.slice(0, 6).join(' | '));
}
