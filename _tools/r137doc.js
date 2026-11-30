// r137doc.js — R.137: Die 056-Bank = KATAKANA (JP-Font!); der EU-Latin-Font = woanders
const fs = require('fs');
const txt = `

## R.137 DIE 056-BANK = DER JP-FONT (Katakana!) — der EU-Font = woanders
- **Die "Buchstaben" in banksbmp.png sind KATAKANA:** "Ь" = ヒ, "У" = ュ,
  "К" = キ, "В" = ビ/ヒ... = die 056-Bank = der JAPANISCHE Font (typisch:
  die Engine = japanisch, alle Regionen teilen den JP-Font oder die
  EU/FR = haben einen Latin-Font als Zusatz-Bank).
- **Die Konsequenz:** der EU-Dialog-Font (Latin) = in einer anderen Bank
  (Kandidaten: 505, 506, 055, oder eine weitere Bank in 056!).
- **DER NAECHSTE ZUG (der EU-Font):**
  1. Die Datei-Liste + die Groessen pruefen (055/056 = die JP-Font-Dateien;
     505/506 = die EU-Menue/Text-Dateien!).
  2. Alle 15616-B- bzw. 1850-B-Bloecke in 505/506 als Roh-BMP rendern
     -> der mit den lateinischen Groß-/Kleinbuchstaben = DER EU-FONT.
  3. Die EU-Font-Glyphen + die Char-Tabelle (507!) = das EU-Charset.
- **Der Beweis der Methode steht:** die Roh-BMP-Renders (1 Render pro
  Kandidat!) zeigen die Glyphen sofort.
- **Projektstand:** die DE-Disc spielbar (d85630b4); das Format + die
  Tabellen + der JP-Font = verstanden; der EU-Latin-Font = der letzte
  Suchraum (1-2 Renders!).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.137 dokumentiert!');
