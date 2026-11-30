// findbase.js – Ermittelt die Load-Base-Adresse von 0BOOT.BIN anhand von Zeigerliteralen
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const bin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const data = makeFsm(bin).readFile('0BOOT.BIN');

// bekanntes String-Offsets
const known = [7212, 7232, 7248];
const table = [];
// Protokolliere alle Vorkommen von Wörtern 0x00 0x06 xxxxxx (Set-Materials für RAM-Zeiger)
for (let i = 0; i < data.length - 3; i++) {
  if (data[i] === 0 && data[i + 1] === 0x06) {
    const v = ((data[i] << 24) | (data[i + 1] << 16) | (data[i + 2] << 8) | data[i + 3]) >>> 0;
    if (v >= 0x06000000 && v <= 0x060FFFFF) table.push({ i, v });
  }
}
console.log('Anzahl 0x600xxxxx-Literale:', table.length);
// Für jedes String-Off: v - off sollte gleich über mehrere erscheinen
for (const k of known) {
  const modes = table.filter(t => (t.v - k) >= 0x06000000 - 20 && (t.v - k) <= 0x060FFFFF + 20)
    .map(t => ({ off: t.off, base: t.v - k }));
  const counts = {};
  modes.forEach(m => { counts[m.base] = (counts[m.base] || 0) + 1; });
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  console.log(`String@${k}: bewertete Basen:`, best.map(b => `0x${Number(b[0]).toString(16)}(${b[1]})`).join(', '));
}
