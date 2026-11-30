// r153doc.js — R.153: Die Runtime-Strukturen + der Code-Bereich
const fs = require('fs');
const txt = `

## R.153 DER CODE- UND TABELLEN-STAND (nach R.152)
- **Der WRAM-H 0xF140-0xF230 = die Runtime-Char-Tabelle:** die Paare
  [ASCII][0x14/0x00] = die Zeichendefinitionen + die Metriken.
- **Der WRAM-H 0xF230+ = CODE** (die BSR-Call-Tabelle: \`0b 40 09 00\`
  wiederholt = die Subsystem-Dispatcher!).
- Die Adress-Literale (0x002B9000/0xBAFC4/0x060F140) = NICHT direkt im
  Code -> ueber Basis-Register + Offsets (die Struktur-Pointer!).
- **DIE ANKER FUER DIE NAECHSTE SESSION:**
  1. Die BSR-Call-Tabelle @0xF240 lesen (die Targets = die Subsysteme:
     Dialog/Input/Video!) -> die Dialog-Routine = EINE davon.
  2. Der MSH2-PC (0x12594) = die Main-Loop; ihre BSR-Kette = der Pfad
     zu den Dialogs.
  3. Der Typewriter-Zaehler @0xBF48 (WRAM-H) + die Zeichen-Puffer =
     die Dialog-Logik.
- **WERKZEUG: sh2dis.js MIT LE!** (word = (b[o+1]<<8)|b[o]) — das ist
  der Schluessel fuer alle weiteren Disassemblierungen!
- **Die grossen Erfolge dieser Runde:** LE-Code lesbar, 507 @0xB9000
  lokalisiert (Char-Tabelle @0xB9040!), Runtime-Tabelle @0xF140,
  ASCII-Basis bewiesen.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.153 dokumentiert!');
