// ssknown.js — Das Known-Plaintext "Though" im VRAM als Tile-Sequenz finden!
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_001.yss');
const V2D = 0x1c7bd6; // der VDP2-Block (die VRAM = die ersten 0x80000?)

// Die Such-Sequenz: "Though" = T(54) h(68) o(6F) u(75) g(67) h(68)
// "rumor" = r(72) u(75) m(6D) o(6F) r(72)
// "killing" = k(6B) i(69) l(6C) l l i n g
const phrases = ['Though', 'rumor', 'killing', 'members'];

for (const ph of phrases) {
  const chars = [...ph].map(c => c.charCodeAt(0));
  // Die Varianten: das u16-LE = char | (pal << 12), pal = 0-15
  for (let pal = 0; pal < 16; pal++) {
    const pat = [];
    for (const c of chars) pat.push((c | (pal << 12)) & 0xFF, ((c | (pal << 12)) >> 8) & 0xFF);
    const hits = [];
    for (let i = 0; i + pat.length <= 0x90000; i++) {
      let ok = true;
      for (let k = 0; k < pat.length; k++) if (ss[V2D + i + k] !== pat[k]) { ok = false; break; }
      if (ok) hits.push(i);
    }
    if (hits.length) console.log('"' + ph + '" pal' + pal + ': @VRAM+0x' + hits.map(h => h.toString(16)).join(', VRAM+0x'));
  }
}
console.log('\nDie VRAM-Scan fertig.');

// Zusätzlich: die GLYPH-Daten-Suche: die "Though"-Tiles = die 4bpp-Glyphen im VRAM
// Der Tile-Inhalt: die 32 B pro Glyph — der erste Tile = 'T' = die Form!
// Suche: die 32-B-Blöcke, die die T-Form haben (die dunklen/nassen Pixel — zu vage!)
// Besser: die 8-B-Zeilen: die T-Form = 0x7C?? — zu vage.
// STATTDessen: die u16-Streams im GANZEN State (die WRAM!) nach der Sequenz durchsuchen!
console.log('\n=== Die Suche im ganzen State (die u16-Formate): ===');
for (const ph of phrases) {
  const chars = [...ph].map(c => c.charCodeAt(0));
  for (let pal = 0; pal < 16; pal++) {
    const pat = [];
    for (const c of chars) pat.push((c | (pal << 12)) & 0xFF, ((c | (pal << 12)) >> 8) & 0xFF);
    const hits = [];
    for (let i = 0; i + pat.length <= ss.length; i++) {
      let ok = true;
      for (let k = 0; k < pat.length; k++) if (ss[i + k] !== pat[k]) { ok = false; break; }
      if (ok) hits.push(i);
      if (hits.length >= 6) break;
    }
    if (hits.length) console.log('"' + ph + '" pal' + pal + ': @0x' + hits.map(h => h.toString(16)).join(', 0x'));
  }
}
