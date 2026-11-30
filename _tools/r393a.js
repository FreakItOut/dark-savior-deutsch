// r393a.js — Welche Bloecke stecken im Save State? (VRAM fuer Schrift-Analyse?)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/fehler.yss');
console.log('Groesse: ' + ss.length);
// Tag-Kandidaten: 4 ASCII-Buchstaben
const tags = {};
for (let i = 0; i + 4 <= ss.length; i++) {
  const b = ss.slice(i, i + 4);
  const s = b.toString('latin1');
  if (/^[A-Z0-9]{4}$/.test(s)) {
    const known = ['YSS ', 'OTHR', 'VRAM', 'CRAM', 'VDP1', 'VDP2', 'SMPC', 'SCSP', 'CART', 'CS2 ', 'M68K', 'SH2 ', 'RTC ', 'BACK', 'BIOS'];
    if (known.includes(s)) { tags[s] = (tags[s] || 0) + 1; if (tags[s] <= 3) console.log('  "' + s + '" bei 0x' + i.toString(16)); }
  }
}
console.log(tags);
// Blockstruktur des YSS: nach dem Header kommen Groesse+Tag?
console.log('\nHeader-Bytes: ' + [...ss.slice(0, 64)].map((x) => x.toString(16).padStart(2, '0')).join(' '));
