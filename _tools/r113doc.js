// r113doc.js — R.113: Der Weiss-LUT-Filter (>=1 Weiss) = 80 Commands, 6 Texturen = Paneele/Drache
const fs = require('fs');
const txt = `

## R.113 DER ENDSTAND DER FILTER + DIE OFFENE STELLE
- Der Weiss-LUT-Filter (>=1 Weiss-Entry): 80 Commands, 6 einzigartige
  Texturen (0xf7e0, 0x119a0, 0x224a0, 0x294a0, 0x29920, 0x56700) =
  als BMP bestaetigt: die dunklen UI-Paneele + ein Drachen-Sprite.
  NICHT der Text. CM=5 (15bpp) = 0 Commands. CM=0 = 1 Leertextur.
- **Die offen gebliebene Moeglichkeit:** der Text = via CALL/RETURN-
  Subroutinen (jump=2!) gezeichnet, ODER die Text-Commands = in einer
  ZWEITEN Command-Liste (die Liste @0 = die Szene!), ODER der Text =
  frisch pro Seite in eine Textur gerendert, die ich mit dem falschen
  Format suchte.
- **DER SAUBERSTE NAECHSTE SCHRITT:** der User laedt State _002 und macht
  einen SOFORT-Screenshot; dann die Screenshot-Text-Maske (die lesbaren
  Pixel, 2x) als Nadel ueber das KORREKTE VDP1-VRAM (V1D+0x34!) in den
  Formaten 4bpp/8bpp/16bpp korrelieren — mit der RICHTIGEN Basis und der
  RICHTIGEN Nadel muss der Match gelingen (r > 0.6).
- **Die Werkzeuge:** sslist.js (der BE-Walk), ssbefix.js, die BMP/PNG-
  Pipeline, ssmassscan.js (die Korrelations-Vorlage — die Basis korrigieren!).
- **Der Lohn:** die Text-Textur -> das Charset -> 507 -> DE -> DAS SPIEL
  ERZAEHLT SEINE GESCHICHTE AUF DEUTSCH!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.113 dokumentiert!');
