// r139doc.js — R.139: Der Kontaktbogen-Plan fuer die 056 (25x 15616)
const fs = require('fs');
const txt = `

## R.139 DER KONTAKTBOGEN-PLAN (die 056 = 25x 15616 B!)
- Die kleinen VDP1-Sprites (4 einzigartige) = Textur-Panels (kein Font).
- Die 506-Strips (fontbank506.txt) = Fragmente.
- **DIE SYSTEMATIK (naechste Session!):** Die 056 (391170 B) in
  15616-B-Schritten als Roh-BMPs rendern (25 Stueck) + als Kontaktbogen
  ansehen -> die Latin-Bank (die A-Z/a-z-Formen!) finden.
  Die 056 @237408 = die KANA-Bank (bewiesen!); die Latin-Bank =
  vermutlich ein anderer 15616er-Block derselben Datei (die Engine
  laedt beide!).
- **Werkzeuge:** sseufont.js (der 128-px-Roh-Render!), ssbandbmp.js
  (die Kana-Baender!), die PNG-Konvertierung.
- **Projektstand:** die DE-Disc spielbar (d85630b4); Format, Tabellen,
  Kana-Font, Bytecode = verstanden; die Latin-Bank = der letzte
  Suchschritt (Kontaktbogen!).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.139 dokumentiert!');
