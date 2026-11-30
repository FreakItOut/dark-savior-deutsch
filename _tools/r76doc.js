// r76doc.js — R.76: Die Diff-Verschmutzung erkannt + die saubere Methode
const fs = require('fs');
const txt = `

## R.76 DER DIFF-LAYER-TEST + DIE SAUBERE METHODE
- **Der Diff-Layer-Render** (nur die geaenderten Nibbles) @0xD1B00+:
  zeigt die Dither-Muster = die Boxen der beiden States sind VERSCHIEDEN
  (die Position/Groesse) → das Diff = verschmutzt durch die Box-Differenzen!
- **Die erkennbaren SOLID-Runs** (die dichten Veraenderungen @den Zeilen
  0 und 8 des 312-px-Renders) = die Box-Kanten/der Text — aber nicht
  sauber trennbar
- **DIE SAUBERE METHODE (die naechste Session):**
  Der User macht ZWEI Save-States im selben Dialog (die GLEICHE Box-Position!),
  aber auf VERSCHIEDENEN TEXTSEITEN (der Dialogtext weitergeblaettert!).
  → Das Diff = REIN der Textwechsel (die Box = identisch!)
  → Die geaenderten Nibbles = die alte + die neue Textseite uebereinander
  → Mit dem Known-Plaintext der beiden Seiten = DAS CHARSET DEKODIERT!
- **DIE ANLEITUNG FUER DEN USER:**
  1. Den Dialog oeffnen (die Textseite 1 sichtbar), STATE A speichern
  2. Den Dialog weiterblaettern (die Textseite 2, die gleiche Box!), STATE B
  3. Die beiden States + die Screenshots beider Textseiten liefern
- **DANN:** das Diff → das Charset → der Script → DE!
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.76 angehaengt.');
