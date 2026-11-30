// r124doc.js — R.124: Die Font-Tabelle @0x1000 vs der Dialog (die Datei-Frage!)
const fs = require('fs');
const txt = `

## R.124 DER FONT-BLOCK @0x1000 ENTLARVT + DIE DIALOG-DATEI-FRAGE
- **Der Dichte-Spitzenblock @0x1000 = die FONT-DEFINITION:** die Records
  [01 0E][20 19][01 0F][20 0C][01 10]... = die Glyph-IDs 0x0E-0x40
  INKREMENTELL mit den Style-Ops 0x01/0x20/0x41 = die Zeichentabelle
  (Glyph -> Breite/Style), NICHT der Dialog!
- **Der 0x1080-Bereich:** [20 1E][01 1C][20 00][01 29][20 1E]... =
  die Zeichen mit 0x1E/0x02 als Trenner-Kandidaten.
- **DIE ENTSCHEIDENDE NEGATIV-ERKENNTNIS:** Die Stride-Scans (1/2/4, alle
  Alignments) ueber ALLE 4 Script-Dateien (507/508/509/517) = 0 Treffer
  fuer unseren Dialog. **Der Dialog steht NICHT in diesen Dateien.**
- **Die neue Datei-Hypothese:** Die Dialoge = in den STAGE-PROGRAMMEN
  (PROGRAM.001-499 = die Level-Skripte!) ODER in 505/506/514/515/516
  (die die frueheren Sessions als Dialog-Kandidaten hatten!).
- **DER NAECHSTE ZUG:**
  1. Die Datei-Liste pruefen (iso_files_de.json): welche PROGRAM.* gibt
     es (die Grossen = die Dialoge!).
  2. Die Pattern-Suche (unser Dialog) ueber ALLE PROGRAM-Dateien
     (automatisiert, strides 1-4) = DIE DIALOG-DATEI FINDEN!
  3. Danach: die Datei dekodieren (das Bytecode-Format ist bekannt!)
     + die Char-Tabelle + das Charset.
- **Der Fortschritt bleibt:** das Bytecode-Format, die Char-Tabelle, die
  Font-Tabelle = entschluesselt. NUR die Datei-Zuordnung offen.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.124 dokumentiert!');
