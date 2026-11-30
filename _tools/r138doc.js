// r138doc.js — R.138: Die EU-Font-Suche (Zwischenstand: 505/506/056-Nachbar = negativ)
const fs = require('fs');
const txt = `

## R.138 DIE EU-FONT-SUCHE (Zwischenstand)
- **Geprueft und negativ:** 506@150788 (Streifen), 505@0 (Noise),
  056@253024 (leer), der State-VDP2 0x51000 (Gradient-Tiles).
- **Die 056-Bank @237408 = KataKana (JP-Font) — die Methode (Roh-BMP)
  ist bewaehrt, aber die Latin-Bank = noch nicht getroffen.**
- **DIE NAECHSTE SYSTEMATIK:**
  1. Die 056 (391170 B = 25x 15616!) in 15616-B-Schritten als Roh-BMPs
     rendern (25 Renders, automatisiert + als Kontaktbogen!) -> die
     Latin-Bank finden (die A-Z/a-z-Formen!).
  2. Ebenso 055 + die 505/506-Blöcke.
  3. Das gefundene Charset + die Char-Tabelle (507) + der Script
     -> die englischen Dialoge -> DE!
- **Der Projektstand:** die DE-Disc spielbar; das Format, die Tabellen,
  die JP-Font = verstanden; die EU-Latin-Font = der letzte Suchschritt
  (Kontaktbogen-Render!).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.138 dokumentiert!');
