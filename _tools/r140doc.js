// r140doc.js — R.140: Der Band-Scan (122 Kandidaten, keine eindeutige Latin-Bank)
const fs = require('fs');
const txt = `

## R.140 DER BAND-SCAN (122 Kandidaten, der letzte visuelle Schritt)
- Der Band-Muster-Scan ueber die 056 = 122 Kandidaten (die Metrik =
  zu locker: die Noise-Bloecke erzeugen Baender). Die Kana-Bank
  @237408 = nicht in den Top-12 -> die Metrik muss verfeinert werden
  (die GLATTEN Glyph-Formen vs das Noise!).
- **DER LETZTE SCHRITT (visuell, im naechsten Budget):** Die 122
  Kandidaten als KONTAKTBOGEN (Thumbnails) rendern + ansehen -> die
  Latin-Bank (A-Z/a-z!) spotten. ODER: die bekannten EU-Menue-Glyphen
  ("Press the Start"!) als Referenz-Maske nutzen.
- **Der Projektstand (R.1-R.140):** die DE-Disc spielbar (d85630b4);
  Format/Tabellen/Kana-Font/Bytecode/Streaming = verstanden; die
  EU-Latin-Font-Bank = der EINE offene Punkt (der Kontaktbogen!).
- **Werkzeuge:** ssfontscan4.js (der Band-Scan), sseufont.js,
  ssbandbmp.js, fontbank.js — alle bereit.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.140 dokumentiert!');
