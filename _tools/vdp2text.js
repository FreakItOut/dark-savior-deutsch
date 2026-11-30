// vdp2text.js — Die VDP2-VRAM-Tilemap: der gerenderte Dialog-Text extrahieren!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');

// Der VDP2-Block: @0x1c7bca tag, size 0x81124, data @0x1c7bd6
const VDP2 = 0x1c7bd6;
const VRAM = VDP2;          // die VRAM zuerst (512 KB)
const CRAM = VDP2 + 0x80000; // die CRAM (4 KB)
const REGS = VDP2 + 0x81000; // die Register (0x124 B)
console.log('Der VDP2-Block: VRAM @0x' + VRAM.toString(16) + ' (512 kB), CRAM @0x' + CRAM.toString(16) + ', REGS @0x' + REGS.toString(16));

// Die Tilemap-Suche: die u16-Runs = die Pattern-Namen
// Der Text-Layer = die Zeilen von 32/64 u16 = die Werte klein (die Tile-Indizes)
// Der ASCII-Font = die Tiles in der ASCII-Reihenfolge → die Indizes = die chars + die Basis
const W = 64; // die Zeilen-Breite testen wir flexibel
function scanTextRows(base, len, label) {
  console.log('\n=== ' + label + ': die Text-Zeilen-Suche (die u16-Tile-Namen) ===');
  const rows = [];
  for (let off = 0; off + W * 2 <= len; off += 2) {
    // 32 u16 = die Zeile prüfen
    let ok = true, vals = [];
    for (let k = 0; k < 32; k++) {
      const v = ss[base + off + k * 2] | (ss[base + off + k * 2 + 1] << 8);
      if (v >= 0x1000) { ok = false; break; }
      vals.push(v);
    }
    if (!ok) continue;
    // Die Text-Zeile = die Werte in einer 0x60-Fenster (die ASCII-Band)
    const nz = vals.filter(v => v !== 0);
    if (nz.length < 6) continue;
    const min = Math.min(...nz), max = Math.max(...nz);
    if (max - min > 0x7f) continue; // die Band zu breit = keine Textzeile
    rows.push({ off: base + off, vals });
  }
  console.log('Die Kandidaten-Zeilen: ' + rows.length);
  // Deduplizieren überlappende (nur alle 64 B weiterspringen ist einfacher — hier: die Ausgabe begrenzen)
  let shown = 0;
  const seen = new Set();
  for (const r of rows) {
    const key = r.vals.slice(0, 20).join(',');
    if (seen.has(key)) continue;
    seen.add(key);
    console.log('  @0x' + (r.off - VDP2).toString(16).padStart(5) + ': ' + r.vals.map(v => v.toString(16).padStart(3, '0')).join(' '));
    if (++shown >= 40) { console.log('  ...'); break; }
  }
  return rows;
}
scanTextRows(VRAM, 0x80000, 'VDP2-VRAM');

// Die Histogramm-Analyse: die häufigsten u16-Werte im VRAM (die Tiles)
console.log('\n=== Die u16-Histogramm-Spitzen im VRAM: ===');
const hist = new Map();
for (let o = VRAM; o + 2 <= VRAM + 0x80000; o += 2) {
  const v = ss[o] | (ss[o + 1] << 8);
  hist.set(v, (hist.get(v) || 0) + 1);
}
const top = [...hist.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40);
for (const [v, c] of top) {
  console.log('  0x' + v.toString(16).padStart(4, '0') + ': ' + c + '×');
}
