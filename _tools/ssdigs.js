// ssdigs.js — Die Dialog-Jagd: bkram.bin + OTHR-WRAMs auf ECHTEN Text scannen
const fs = require('fs');
const path = require('path');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
const bkram = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/bkram.bin');
console.log('Save-State: ' + ss.length + ' B | bkram.bin: ' + bkram.length + ' B');

// Die OTHR-Region (die WRAMs) aus dem State
const OTHR_DATA = 0x248d1a, OTHR_SIZE = 0x73802c;
const othr = ss.slice(OTHR_DATA, OTHR_DATA + OTHR_SIZE);

// 1) Die Plain-ASCII-Fragment-Suche in bkram.bin
console.log('\n=== bkram.bin: die Plain-ASCII-Suche ===');
for (const frag of ['What was', 'what was', 'ust now', 'hat was that', 'just now', ' Garian', 'Garian', 'Kayna', 'MAIN MENU', 'Chapter']) {
  const pat = Buffer.from(frag, 'latin1');
  const hits = [];
  for (let i = 0; i + pat.length <= bkram.length && hits.length < 6; i++) {
    let ok = true;
    for (let k = 0; k < pat.length; k++) if (bkram[i + k] !== pat[k]) { ok = false; break; }
    if (ok) hits.push(i);
  }
  if (hits.length) console.log('  "' + frag + '": ' + hits.map(h => '0x' + h.toString(16)).join(', '));
  else console.log('  "' + frag + '": 0');
}

// 2) Die OTHR: die gleiche Suche
console.log('\n=== OTHR (die WRAMs): die Plain-ASCII-Suche ===');
for (const frag of ['What was', 'what was', 'ust now', 'hat was that', 'just now', 'Garian', 'Kayna', 'Chapter']) {
  const pat = Buffer.from(frag, 'latin1');
  const hits = [];
  for (let i = 0; i + pat.length <= othr.length && hits.length < 6; i++) {
    let ok = true;
    for (let k = 0; k < pat.length; k++) if (othr[i + k] !== pat[k]) { ok = false; break; }
    if (ok) hits.push(i);
  }
  if (hits.length) console.log('  "' + frag + '": OTHR+0x' + hits.map(h => h.toString(16)).join(', OTHR+0x'));
  else console.log('  "' + frag + '": 0');
}

// 3) Der Letter-Frequenz-Text-Scanner (echte Wörter vs. Grafik-Nibbles)
function scanText(buf, label) {
  console.log('\n=== ' + label + ': der Letter-Text-Scanner (Runs mit >= 70% Buchstaben) ===');
  const isLetter = c => (c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a);
  const isPunct = c => c === 0x20 || c === 0x27 || c === 0x2c || c === 0x2e || c === 0x21 || c === 0x3f || c === 0x2d;
  const runs = [];
  let st = -1, letters = 0;
  for (let i = 0; i < buf.length; i++) {
    const c = buf[i];
    if (isLetter(c) || isPunct(c)) {
      if (st < 0) { st = i; letters = 0; }
      if (isLetter(c)) letters++;
    } else {
      if (st >= 0 && i - st >= 14 && letters / (i - st) >= 0.7) runs.push({ st, en: i });
      st = -1;
    }
  }
  console.log('Text-Runs: ' + runs.length);
  // Dedupe + Top-50
  const seen = new Set();
  let shown = 0;
  for (const r of runs) {
    const s = buf.slice(r.st, r.en).toString('latin1');
    const key = s.slice(0, 40);
    if (seen.has(key)) continue;
    seen.add(key);
    console.log('  @0x' + r.st.toString(16) + ' (' + (r.en - r.st) + ' B): "' + s.slice(0, 84) + '"');
    if (++shown >= 50) break;
  }
  return runs;
}
const bkRuns = scanText(bkram, 'bkram.bin');
const othrRuns = scanText(othr, 'OTHR');
