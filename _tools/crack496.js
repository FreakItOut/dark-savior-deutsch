// crack496.js — Brute-Force-Single-Byte-Rot(XOR/SUB) über EU-PROGRAM.496 KB177..192,
// Bewertung: englische Trigramme («the», «ing», «ion», «and», «tha», «hat», «you», «ati»).
// Ziel: rausfinden ob der Dialogtext konstant verschobene ASCII ist.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('D_SAVIOR/PROGRAM.496');

const A = 177 * 1024, B = 193 * 1024;
const seg = eu.slice(A, B);
const TRI = ['the', 'ing', 'ion', 'and', 'tha', 'hat', 'you', 'ati', 'ent', 'ith', 'was', 'that', 'just'];
const score = s => { let n = 0; for (const t of TRI) { let i = -1; while ((i = s.indexOf(t, i + 1)) !== -1) n++; } return n; };
const res = [];
for (let mode = 0; mode < 2; mode++) {   // 0=SUB, 1=XOR
  for (let k = 0; k < 256; k++) {
    let out = '';
    for (let i = 0; i < seg.length; i += 3) {
      const v = mode === 0 ? (seg[i] - k + 256) % 256 : (seg[i] ^ k);
      out += (v >= 32 && v < 127) ? String.fromCharCode(v) : '.';
    }
    res.push({ mode, k, score: score(out) });
  }
}
res.sort((x, y) => y.score - x.score);
console.log('Top Ergebnisse (versamplet alle 3 Bytes):');
for (const r of res.slice(0, 8)) {
  let out = '';
  const m = r.mode, k = r.k;
  for (let i = 0; i < Math.min(3000, seg.length); i += 3) {
    const v = m === 0 ? (seg[i] - k + 256) % 256 : (seg[i] ^ k);
    out += (v >= 32 && v < 127) ? String.fromCharCode(v) : '.';
  }
  console.log(`mode=${m === 0 ? 'SUB' : 'XOR'} key=0x${k.toString(16).padStart(2, '0')} score=${r.score}\n   ${out.slice(0, 200)}`);
}
// Zusatzprobe: Byte-Häufigkeit des Segments für Signatur
const h = new Array(256).fill(0);
for (const v of seg) h[v]++;
const top = [...h.keys()].sort((a, b) => h[b] - h[a]).slice(0, 12).map(k2 => '0x' + k2.toString(16) + ':' + h[k2]).join(' ');
console.log('Top-Bytes Segment:', top);
