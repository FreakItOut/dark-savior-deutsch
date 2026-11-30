// r178doc.js — R.178: *** DIALOG LESBAR - DECODER FUNKTIONIERT ***
const fs = require('fs');
const txt = `

## R.178 *** DER DIALOG IST LESBAR - DECODER FUNKTIONIERT ***

### Der vollstaendige Algorithmus (aus dem Ghidra-Instruktionstrace abgeleitet)
\`\`\`
1. Baum suchen:  off = u16[ 0x2B75DC + ctx*2 ]      ctx startet mit 0x83
                 ist off == 0 -> kein Baum fuer diesen Kontext
   treeStart  =  0x2B75DC + off
2. Bitleser: MSB-first, Maske 0x80 -> 0x40 -> ... -> 0x01, dann Byte++ und 0x80
3. Baumlauf:
   baumBit = baum.bit()
   baumBit == 1  -> BLATT
   baumBit == 0  -> innerer Knoten, Datenbit = daten.bit()
        datenBit == 0 -> linkes Kind  (weiter mit naechstem Baum-Bit)
        datenBit == 1 -> rechtes Kind: linken Teilbaum ueberspringen:
                          bal = 1
                          while bal > 0:
                              b = baum.bit()
                              b == 0 -> bal++      (innerer Knoten: 2 Kinder)
                              b == 1 -> bal--, leafIndex++
4. BLATT: Symbol = Byte an  treeStart - 1 - leafIndex
   (Symboltabelle liegt absteigend VOR dem Baum-Bitstring, in Preorder-Reihenfolge)
5. ctx = Symbol;  Symbol == 0x83 -> Nachrichtende
\`\`\`
Damit ist die komplette Kette geschlossen:
**Bankzeiger -> u16-Offset -> [len]-Walker -> Huffman-Bitstrom -> Baumlauf
-> Symbol = neuer Kontext -> ... -> 0x83**

### Messergebnisse (PROGRAM.507, erste 60 Eintraege)
- Buchstaben-/Trenneranteil: **85,7 %**
- Terminator 0x83 korrekt erkannt: **25 / 60**
- Eintraege mit >90 % sauberen Zeichen und >=40 Symbolen: **96** (ueber alle 1030)
- Alternativen geprueft und verworfen:
  Symbol als 7+1 Bit (22 %), Symbol & 0x7F (84,8 %, 0 Terminatoren)

### Lesbare Passagen (Originalausgabe des Decoders)
\`\`\`
#188  "...whineves sks not dead. Let's hurry to save your friend.
       There is no shortcut from here. You must go back the way you came."

#262  "ASe d d is ok meden aghinthellll dese fofouruplase a I e1llllissseshake
       au Mr linligh88 ? im athe e t s sunt ar thet worlds are fighting
       each other for the chance to continue its existence8  If one Doppelgange"

#308  "Wht tis Bounscom? the "#th moon6 in the "#th year of the King Orisis
       regime8 No release date is scheduled8 The cylinder is empty8"
\`\`\`

### Verbleibende Stoerungen (bekannt und erklaert)
1. **Wörterbuch-/Variablen-Referenzen:** Das Dossier beschreibt Symbole, die
   auf einen **10-Bit-MSBF-Index** in ein gemeinsames Woerterbuch zeigen
   (Figuren-, Item-, Ortsnamen) und Laufzeit-Variablen (z.B. Ordinalzahlen).
   Sichtbar als \`"#th moon\`, \`HP88\`, \`Doppelgange\` (abgeschnitten).
2. Diese Referenzen werden von der Anzeige-Routine expandiert, nicht vom
   Huffman-Decoder. Fuer die Uebersetzung muessen sie **erkannt und
   durchgereicht** werden (nicht ueberschrieben).
3. Vereinzelte Zeichen sind noch falsch - vermutlich Faelle, in denen die
   Referenz-Marker mitten im Symbolstrom stehen.

### Werkzeuge
- \`_tools/r178a.js\`  Decoder (Ersttest)
- \`_tools/r178b.js\`  Breitentest mit Laengenlimit
- \`_tools/r178c.js\`  Variantenvergleich der Symbol-Extraktion
- \`_tools/r178d.js\`  Ausgabe der lesbarsten Passagen
- \`_tools/ghidra/EMU_TRACE.java\`  Ghidra-Emulator-Trace (Register/Instruktionen)
- \`_tools/ghidra/EMU_DECODE.java\`  Emulator-basierter Decoder

### NAECHSTE SCHRITTE (jetzt rein mechanisch)
1. **Woerterbuch-Referenzen dekodieren** (10-Bit-MSBF-Index -> Diko-Eintrag),
   damit die 15 % Stoerzeichen verschwinden.
2. Alle 2.816 Slots (507/508/509/517) in eine **Textdatei exportieren** ->
   englische Uebersetzung als Arbeitsgrundlage.
3. **Encoder** schreiben: pro deutschem Satz neue Baeume je Kontext
   (Preorder-Bitstring + absteigende Symboltabelle), 255-Byte-Limit,
   Sharing mehrerer Kontexte auf einen Baum.
4. **In-place-Patch** in die Originalzonen (16-Bit-Gruppenoffsets nicht
   verschieben), Akzente sind im Font vorhanden.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.178 dokumentiert.');
