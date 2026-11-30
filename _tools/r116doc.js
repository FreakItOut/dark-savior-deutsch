// r116doc.js — R.116: DER WRAM-H-ZEILEN-BEREICH (die Typewriter-/Ringpuffer-Struktur!)
const fs = require('fs');
const txt = `

## R.116 DER WRAM-H-DIALOGBEREICH 0xBE00-0xBF60 ENTDECKT (die Zeilen-Verwaltung!)
- **Die Struktur @0xBF40 (in ALLEN 4 States vorhanden!):**
  [9 B Header: 00 01 00 00 00 00 00 00 + der variable Byte] +
  [14 B: die 7-Slot-Struktur] + [3 B 0] + [der Pointer (LE) -> 0xBF4F].
- **DIE 14-BYTE-STRUKTUR = EINE RINGPUFFER-VERKETTUNG:** in jedem State
  erscheint jeder Wert genau ZWEIMAL (einmal pro Spalte) = die 7 Slots
  der letzten 7 Dialogzeilen (die Kette!). Die Werte = die Slot-IDs
  (0x02-0x3B = ein Pool bis 0x40). **Das ist KEIN Text.**
- **Die Zeilen-Puffer:** Pointer @0xBE10, 0xBE70, 0xBED0 (0x60 B/Zeile =
  die 96-Zeichen-Zeilen!). Die leeren = \`02 00 ff ff 00...\` (der
  Sentinel). Die aktuellen = in _001/_002 geschrieben (durch die
  Typewriter-/Seiten-Animation leer geraeumt).
- **Die Glyph-Kandidaten:** @0xBF38 = \`10 20 25\` (3 kleine Werte) und
  die 14-Byte-Struktur mit den kleinen Werten. Die echte Index-Folge
  liegt in den Zeilen-Puffern (0xBE10+0x60*n) — beim naechsten
  Dialog-Fortschritt (die Typewriter = frisch geschrieben) = volle
  Zeilen mit den Glyph-Indizes!
- **DER NAECHSTE TEST:** einen State MITTEN in der Textanzeige (ein
  Zeichen getippt) speichern -> die Puffer @0xBE10+ sind dann GEFUELLT
  (die Indizes = die Zeile!) + der Klartext vom User -> DAS CHARSET!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.116 dokumentiert!');
