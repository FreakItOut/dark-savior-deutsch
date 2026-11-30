// r183doc.js — R.183: Symbol-Round-Trip (Encoder-Validierung)
const fs = require('fs');
const txt = `

## R.183 SYMBOL-ROUND-TRIP: ENCODER NOCH NICHT KONSISTENT

Test: 300 Eintraege dekodieren -> mit den vorhandenen Baeumen neu kodieren ->
die neuen Bytes wieder dekodieren -> Symbolfolgen vergleichen.

\`\`\`
300 Eintraege: identisch = 15, abweichend = 126, Fehler = 159,
               kodierte Laenge <= 255 B: 141
Beispiele:
  #0  orig 13 Symbole -> neu 6 Symbole (Abbruch "bits")
  #3  orig 23 Symbole -> neu 12 Symbole
\`\`\`
=> Der **Encoder** ist noch nicht konsistent: die aus dem Baum abgeleiteten
   Codes erzeugen beim Rueckdekodieren eine andere Symbolfolge.

### Ursachen-Hypothesen (in dieser Reihenfolge pruefen)
1. **Doppelte Symbole im Baum.** Mehrere Blaetter koennen dasselbe Symbol
   tragen; \`codesFor\` nimmt das erste. Fuer die Dekodierung ist das
   gleichgueltig, fuer eine *byte-genaue* Rekonstruktion nicht.
   -> Pro Blatt muesste geprueft werden, welches Blatt das Original nutzte.
2. **Symbolliste nicht eindeutig adressiert.** Die Symbolbytes liegen
   absteigend vor dem Baum (\`ts-1-leaf\`); wenn an dieser Stelle
   Ueberschneidungen mit dem vorherigen Kontextblock auftreten, koennte die
   Zuordnung Leaf<->Symbol in Randfaellen kippen.
3. **Decoder selbst nicht 100 %** (85 % Quote) - dann ist die Eingabe fuer
   den Encoder bereits fehlerhaft; Fehler pflanzen sich fort.
4. **Bitphase/Kopfbytes** je Eintrag.

### Was bereits gesichert ist
- Lesbarer Dialog (85 %, 1.901/2.816 Terminatoren) - \`_work/dialog_de_source.txt\`
- Codepage + Steuercodes + 44 Namens-Tokens (R.180/181)
- Baeume, Walk-Semantik und Symbolablage prinzipiell verstanden
- Ghidra-Emulator kann den Originalcode jederzeit als Referenz ausfuehren

### NAECHSTER SCHRITT (praezise)
Den **Originalcode als Orakel** nutzen: mit dem Ghidra-Emulator eine
*Kodier*-Routine suchen (im Spiel gibt es keine - das Spiel dekodiert nur).
Deshalb bleibt nur der Weg ueber die Struktur:
1. Bei einem Eintrag mit *einem* Symbol (z.B. #6: 1 Symbol) den Bitstrom
   exakt nachrechnen: Baum, Pfad, Laenge in Bit, Vergleich mit Laenge*8.
2. Daraus die exakte Bitphase und die Blatt-/Symbolzuordnung ableiten.
3. Dann groesser werden (2, 3, 10 Symbole) und den Encoder schrittweise
   byte-genau machen.
4. Erst danach uebersetzen und patchen.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.183 dokumentiert.');
