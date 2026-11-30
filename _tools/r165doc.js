// r165doc.js — R.165: Landstalker-Weg (b) — Ergebnis
const fs = require('fs');
const txt = `

## R.165 WEG (b): LANDSTALKER-FORMAT BESCHAFFEN — ERGEBNIS

### Gefunden / bestaetigt
- Der Codec ist derselbe wie in **Landstalker** (Climax). Das bestaetigt auch
  die Landstalker-Disassembly-README: "Most strings are encoded with the
  Huffman algorithm. The Landstalker Translation Tool by Gufino2 can be used
  to extract and recompress the string data."
- Es existieren zwei offene Werkzeuge:
  - Landstalker Translation Tool (Gufino2), romhacking.net/utilities/423
  - Landstalker Editor (lordmir), romhacking.net/utilities/1772 (mit Quellcode)
  - Landstalker-Disassembly (lordmir), github.com/lordmir/landstalker_disasm_working
    (IDA-Datenbank .idb + landstalker.asm)

### Was NICHT erreichbar war
- **romhacking.net liefert 403** (Bot-Schutz) -> Tool-Doku/Readme nicht lesbar.
- Die Landstalker-Disassembly ist eine **IDA-Datenbank (.idb) + eine sehr grosse
  .asm-Listung**; das Decoder-Routine-Detail ist ueber Web-Fetch nicht
  gezielt greifbar (keine Range-Fetches).
- Eine oeffentlich zugaengliche, textuelle Spezifikation des
  **Landstalker-Baumlayouts** (Bitlaengen vs. Knotenarray) wurde nicht gefunden.
=> Der Landstalker-Weg liefert die **Bestaetigung der Verfahrensfamilie**,
   aber nicht das benoetigte Baum-Layout.

### NEUE, WICHTIGE ERKENNTNIS (Korrektur zu R.164)
Der 5065-Byte-Block am Bankanfang (507: 0x1FCE..0x3397) ist wahrscheinlich
**NICHT** die Baumsammlung, sondern das im Dossier erwaehnte
**gemeinsame WOERTERBUCH** ("un dictionnaire commun de plusieurs centaines
d'entrees"):
- 5065 B / ~500 Eintraege = ~10 B je Eintrag -> plausibel
- identisch in allen 4 Kapiteln (gemeinsames Diko)  ✓
- sprachabhaengig (Diko enthaelt sprachspezifische Eintraege)  ✓
- hohe Entropie, weil die Eintraege selbst kodiert sind
Die **Baeume** sind damit weiterhin offen.

### Empfehlung fuer den naechsten Zug
1. **Den 5065-Byte-Block als Woerterbuch analysieren** (Eintragslaengen,
   Code-Werte, Bezug zu den 10-Bit-MSBF-Indizes aus dem Dossier).
2. **Den Decoder real disassemblieren** statt per Web-Fetch zu suchen:
   program.004 in eine echte Umgebung laden (Ghidra/IDA/File Lab) mit
   Ladebasis **0x00292000** (bewiesen). Ausgangspunkte:
   - 0x2938D4 (Bankloader, liest *(0x002B9004))
   - 0x2A1010 / 0x2A1086 (Thunks)
   - 0x2A66BE (Task-Init)
   - 0x2A5350-Bereich (setzt 0x002B81xx-Zeiger)
   Dort ist die Bit-Lese-Schleife mit Kontext-Index zu finden; daraus ergibt
   sich das Baumlayout direkt.
3. Alternativ: **SaviorVGP direkt kontaktieren** (Delta-Island-Forum, PN,
   oder YouTube @SaviorVGP). Er hat Decoder UND Encoder gebaut und im Topic
   angeboten, technische Fragen zu beantworten. Das ist der schnellste Weg
   zum Baumlayout - und fuer ein deutsches Projekt voellig legitim.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.165 dokumentiert.');
