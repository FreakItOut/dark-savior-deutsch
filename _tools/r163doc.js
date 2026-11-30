// r163doc.js — R.163: DAS FORMAT IST ENTSCHLUESSELT (externe Quelle: SaviorVGP)
const fs = require('fs');
const txt = `

## R.163 *** DURCHBRUCH: DAS DIALOG-FORMAT IST BEKANNT ***

Quelle: SaviorVGP (Autor der frz. Uebersetzung), technisches Dossier im
Delta-Island-Forum, Topic "[TRAD] Dark Savior - 100% - Release dispo",
t=6748, Seite 2, Beitrag vom 03.10.2026.
URL: https://www.delta-island.com/forum/viewtopic.php?f=189&t=6748&start=12

### DAS FORMAT
1. **Kontextueller Huffman-Code der ORDNUNG 1** (Vorgaengerzeichen bestimmt
   den Baum). Gleiches Verfahren wie **Landstalker** (ebenfalls Climax) —
   das war der entscheidende Hinweis des Autors.
   => KEINE LZ-Kompression, KEINE Verschluesselung.
2. **Bankzeiger:** In \`program.xxx\` steht **bei Offset +4 ein absoluter
   SH2-Zeiger** auf die Speicheradresse der Bank.
3. **Bankanfang:** u16 = **Groesse der Gruppentabelle**.
4. **Gruppen a 256 Eintraege.** Dialog-ID = \`Gruppe * 256 + Index\`.
   Eintraege haben KEINEN absoluten Zeiger: sie liegen sequenziell als
   \`[1 Byte Laenge][Huffman-Stream]\`; der Motor laeuft die Laengenbytes
   nacheinander ab, um Eintrag xx einer Gruppe zu finden.
5. **0x83 ist Initialkontext UND Nachrichten-Terminator:**
   \`0x83 -> Z1 -> Z2 -> ... -> Zn -> 0x83\`
   Jedes dekodierte Symbol ist der Kontext des naechsten Symbols.
6. **132 Kontexte (0x00..0x83)** = 132 Huffman-Baeume, gespeichert in
   \`program.004\`. Mehrere Kontexte duerfen **denselben Baum teilen**
   (das nutzte der Autor, um Franzoesisch in die Original-Zonen zu quetschen,
   ohne den Decoder zu patchen).
7. **Gemeinsames Woerterbuch** (mehrere Hundert Eintraege): manche
   Huffman-Symbole zeigen auf einen **10-Bit-MSBF-Index** in dieses Diko
   (z.B. 02 = Garian, 03 = Bilan). Notation im Dossier: \`<C06:0C>\`.
8. **Harte Grenze: 255 Byte pro Eintrag** (1-Byte-Laenge), Padding mit 0
   bis zur Byte-Grenze.
9. \`program.004\` enthaelt eine **Textkopie** einiger Texte aus
   \`program.517\` -> beide muessen zusammen uebersetzt werden.
10. **Lateinische Akzente sind im Original bereits im Font enthalten.**
11. Gruppenende: eine \`00\`-Eintragung markiert "keine weiteren Eintraege"
    (das ist NICHT der Satz-Terminator).
12. Fehlerfall des Original-Decoders (wichtig fuer eigene Encoder):
    \`"Original tables cannot encode transition 4A -> 65"\` — d.h. der Baum
    fuer Kontext 'J' enthielt keine Kante zu 'e'.

### WARUM ALLE FRUEHEREN TESTS NEGATIV WAREN
- Hohe Byte-Entropie (~7,7 bit) = Bitstrom eines Huffman-Codes, kein Zufall.
- Keine Spalten-/Satzstruktur fuer Stride 2..80 = Bitstrom, keine Records.
- Kein LZSS, kein PRS, kein Einzelbyte-/Positions-XOR = gar keine
  LZ-/XOR-Kompression.
- Variable Dateigroesse je Sprache = Huffman-Laengen aendern sich.
- Die gefundenen "+0x12-Stride"-Tabellen = die **Gruppentabellen-Zeiger**
  (16-Bit-Offsets) im Bankkopf.
- 0x?F-Haeufung (22%) und 0x00-Haeufung (5%) = typische Huffman-Bitmuster.

### KONSEQUENZ FUER DAS PROJEKT
Der Weg ist jetzt klar und deterministisch:
1. **Bankstruktur parsen:** \`program.507/508/509/517\` (+ 514/515) bei +4
   den Bankzeiger lesen, am Bankanfang die Gruppentabelle (u16-Groesse,
   dann 16-Bit-Gruppen-Offsets) und die Eintraege
   \`[len][huffman]\` durchlaufen.
2. **Die 132 Huffman-Baeume aus \`program.004\` extrahieren.** Dazu die
   Kontext-Tabelle (132 Eintraege) in program.004 lokalisieren; jeder
   Eintrag zeigt auf einen Baum (Bitlaengen/Code-Tabelle).
3. **Decoder schreiben** (Kontext 0x83 -> Symbol -> neues Kontextbyte;
   Sonderfall Woerterbuch-Symbol -> 10-Bit-MSBF-Index in Diko).
4. **Englischen Text lesen** -> uebersetzen.
5. **Encoder schreiben:** pro deutschem Satz neue Huffman-Baeume pro
   Kontext erzeugen, die in die Originalzonen passen (255-Byte-Limit!),
   Sharing mehrerer Kontexte auf einen Baum erlaubt.
6. **Patchen:** Eintraege in-place ersetzen, nie die Zone verlassen
   (Gruppen-Offsets sind 16 Bit!). Kein Repointing der Bank noetig.
7. Fuer Umlaute: **die Akzent-Glyphen existieren bereits im Font**
   -> keine neue Font-Datei noetig (unsere \`defont_tiles.bin\` bleibt Reserve).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.163 dokumentiert (Format vollstaendig).');
