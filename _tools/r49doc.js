// r49doc.js — R.49: die finale Session-Conclusio
const fs = require('fs');
const txt = `

## R.49 DIE SESSION-CONCLUSIO (der finale Stand aller 49 Revisionen)
- Die gesicherte DE-Uebersetzung: die Menues, Save, BIOS, Sound-Test,
  Wellennamen = DEUTSCH auf der Disc (SHA d85630b4...) = spielbar getestet!
- **Die Dialog-System-Map:**
  1. Die Cutscenes (514/515) = [2b]-Records + [0f][lo]-Glyphs = DE moeglich!
  2. Die In-Game-Dialoge (507/508/509/517) = KOMPROMIERT (der Codec!)
  3. Die Dialog-Engine (497) = der Renderer (sprachneutral, EU=FR=JP!)
  4. Der Dekompressor = eine SEPARATE Funktion (nicht 497!)
- **Der Dekompressor = zu finden in:** 0BOOT oder die 497+498+499-Gruppe;
  die Signatur = der Flag-Byte-Read + die Bit-Tests + die Kopier-Loops;
  die Suche = ueber die SH2-Disassembly (sh2dis.js = das fertige Tool!)
  mit dem Fokus auf die Code-Regionen die die 507-Daten-Adresse laden.
- **Der naechste Session-Schritt (priorisiert):**
  A. Der 507-Load-Address-Trace: welcher Code referenziert die
     507-Daten? -> der Loader -> der Dekompressor-Aufruf in der Kette!
  B. Die 514/515-Cutscene-DE = der unabhaengige parallele Erfolg!
- **Der User-Korpus (60 BMPs) = die Verifikations-Basis.**
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.49 angehaengt.');
