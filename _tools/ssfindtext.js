// ssfindtext.js — Die Known-Plaintext-Suche im u16-Tilemap-Format über den ganzen State
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');

// Die Suchwörter aus dem bekannten Korpus
const words = ['Garian', 'Nick', 'killed', 'Ugh', 'come out', 'Kayna', 'Chapter'];

// Die Formate: das u16 pro Zeichen (LE) = char | (pal << 12)
const results = [];
for (const w of words) {
  const chars = [...w].map(c => c.charCodeAt(0));
  for (let pal = 0; pal < 16; pal++) {
    const pat = [];
    for (const c of chars) { pat.push(c & 0xFF, ((c >> 8) | (pal << 4)) & 0xFF); }
    // Die Suche
    for (let i = 0; i + pat.length <= ss.length; i++) {
      let ok = true;
      for (let k = 0; k < pat.length; k++) {
        if (ss[i + k] !== pat[k]) { ok = false; break; }
      }
      if (ok) { results.push({ w, pal, i }); if (results.length > 30) break; }
    }
    if (results.length > 30) break;
  }
  if (results.length > 30) break;
}
console.log('Die Treffer (das u16-Format): ' + results.length);
for (const r of results.slice(0, 30)) {
  console.log('  "' + r.w + '" pal' + r.pal + ' @0x' + r.i.toString(16));
}

// Zusätzlich: das BYTES-Format mit 0x20-Offset (die Tile# = char-0x20)
const results2 = [];
for (const w of words) {
  const pat = [...w].map(c => c.charCodeAt(0) - 0x20);
  for (let i = 0; i + pat.length <= ss.length; i++) {
    let ok = true;
    for (let k = 0; k < pat.length; k++) {
      if (ss[i + k] !== pat[k]) { ok = false; break; }
    }
    if (ok) { results2.push({ w, i }); if (results2.length > 20) break; }
  }
}
console.log('\nDie Treffer (die char-0x20-Bytes): ' + results2.length);
for (const r of results2.slice(0, 20)) {
  console.log('  "' + r.w + '" @0x' + r.i.toString(16));
}

// Die Blockzuordnung
function whereIs(off) {
  const blocks = [
    ['CS2 ', 0x30, 0x7e169], ['MSH2', 0x7e1a5, 0x2abe], ['SSH2', 0x80c6f, 0x2abf],
    ['SCSP', 0x8373a, 0x83758], ['SCU ', 0x106e9e, 0xa80], ['SMPC', 0x10792a, 0x260],
    ['VDP1', 0x107b96, 0xc0034], ['VDP2', 0x1c7bd6, 0x81124], ['OTHR', 0x248d1a, 0x73802c],
  ];
  for (const [tag, data, size] of blocks) {
    if (off >= data && off < data + size) return tag + '+0x' + (off - data).toString(16);
  }
  return '?';
}
for (const r of results.slice(0, 10)) console.log('  ' + r.w + ' @0x' + r.i.toString(16) + ' = ' + whereIs(r.i));
