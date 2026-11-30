// unpack496.js — Bit-Stream-Entpackung des Verdachtsblocks:
// Geschätze Formate: 7-Bit-ASCII ( LSB/MSB-first ), 6-Bit (c = v+0x20 / v+0x60), 5-Bit.
// Score = englische Trigramme.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))).readFile('D_SAVIOR/PROGRAM.496');
const seg = eu.slice(177 * 1024, 193 * 1024);

const TRI = ['the', 'ing', 'and', 'ion', 'hat', 'was', 'you', 'tha', 'ent', 'that', 'just', ' thi', 'what'];
const score = s => { let n = 0; for (const t of TRI) { let i = -1; while ((i = s.indexOf(t, i + 1)) !== -1) n += t.length; } return n; };

function unpack(bits, variant, offset, mapMode) {
  // variant: 'lsb' Bit 0..7, 'msb' Bit 7..0; offset = Start-Bitphase
  const out = [];
  let acc = 0, accBits = 0;
  const bit = i => {
    const by = seg[i >> 3];
    const p = i & 7;
    return variant === 'lsb' ? ((by >> p) & 1) : ((by >> (7 - p)) & 1);
  };
  for (let i = offset; i + bits <= seg.length * 8; i += bits) {
    let v = 0;
    if (variant === 'lsb') { for (let k = 0; k < bits; k++) v |= bit(i + k) << k; }
    else { for (let k = 0; k < bits; k++) v = (v << 1) | bit(i + k); }
    let c;
    if (mapMode === '7bit') c = v & 0x7f;
    else if (mapMode === '6bit') c = v + 0x20;
    else c = v + 0x40; // 5bit: A-
    out.push(c);
  }
  return out.map(c => (c >= 32 && c < 127) ? String.fromCharCode(c) : '.').join('');
}
const results = [];
for (const bits of [7, 6, 5]) {
  for (const variant of ['lsb', 'msb']) {
    for (let phase = 0; phase < bits; phase++) {
      for (const mapMode of (bits === 7 ? ['7bit'] : bits === 6 ? ['6bit', '6bit2'] : ['5bit', '5b2'])) {
        let txt;
        if (mapMode === '6bit2') { // c = v + 0x60 (Kleinbuchstaben-Annahme)
          const orig = unpack(bits, variant, phase, '6bit');
          txt = [...orig].map(ch => String.fromCharCode(ch.charCodeAt(0) + 0x40)).join('');
        } else if (mapMode === '5b2') {
          const orig = unpack(bits, variant, phase, '5bit');
          txt = [...orig].map(ch => String.fromCharCode(ch.charCodeAt(0) + 0x20)).join('');
        } else txt = unpack(bits, variant, phase, mapMode);
        results.push({ bits, variant, phase, mapMode, score: score(txt), txt: txt.slice(0, 180) });
      }
    }
  }
}
results.sort((a, b) => b.score - a.score);
console.log('Top-8 Bit-Entpackungen:');
for (const r of results.slice(0, 8)) console.log(`${r.bits}bit ${r.variant} phase=${r.phase} map=${r.mapMode} score=${r.score}\n   ${r.txt}\n`);
