// r179doc.js — R.179: Voller Export + Fehleranalyse
const fs = require('fs');
const txt = `

## R.179 VOLLER DIALOG-EXPORT + FEHLERANALYSE

### Export
**\`_work/dialog_en.txt\`** - alle 2.816 Slots aus PROGRAM.507/508/509/517,
je Zeile: \`Index (Laenge) Text\`, Steuerzeichen als \`{xx}\`.
\`\`\`
0188 (73B) ...whineves sks not dead8{00}Let1s hurry to save your friend8
           {02}{07}There is no shortcut{00}from here8 You must go back
           {00}the way you came8
0308 (158B) ...the "#th moon6 in the "#th year{00}of the King Orisis
           regime8{02}No release date is scheduled8{02}The cylinder is empty8
\`\`\`

### Index-Versatz optimiert (alle 2.816 Slots)
\`\`\`
delta  Buchstaben%  Terminatoren
  -1       4,7         388/2816
   0      85,4        1901/2816   <== optimal
  +1       8,4        1498/2816
\`\`\`
=> Die Symboladresse \`treeStart - 1 - leafIndex\` ist **exakt richtig**
   (jeder andere Versatz bricht die Quote ein).

### Die drei Fehlerklassen (jetzt benannt)
1. **Steuercodes** - vollstaendig korrekt dekodiert, nur unbekannt benannt:
   \`{00}\` sehr haeufig (Zeilenumbruch/Leerzeichen?), \`{02}\`, \`{06}\`, \`{07}\`,
   \`{0c}\`. Sie stehen genau an Satz-/Absatzgrenzen.
2. **Woerterbuch-/Variablen-Referenzen** (Dossier: 10-Bit-MSBF-Index):
   sichtbar als \`"#th moon\`, \`"#th year\`, abgeschnittene Namen.
3. **Einzelne falsche Symbole**: \`8\` statt \`.\`, \`1\` statt \`'\` -
   beide exakt **+0x0A**. Tritt nur bei Blaettern auf, die ueber das
   Ueberspringen des linken Teilbaums erreicht werden.
   Verdacht: im Original wird beim Verlassen der Skip-Schleife (Sprung nach
   0x2A4F02) das **zuletzt geladene Byte** (r1) mit der frisch geladenen
   Maske (r3=0x80) getestet, d.h. ein Bit des VORIGEN Bytes erneut geprueft.
   Das ist ein Randfall beim Masken-Ueberlauf und betrifft ca. 1/8 der
   Skip-Ausgaenge.

### Qualitaetsstand
- 85,4 % lesbare Zeichen
- 1901 von 2816 Nachrichten mit korrekt erkanntem Terminator (67,5 %)
- 96 Eintraege mit >90 % sauberen Zeichen und >=40 Symbolen
- Inhaltlich klar lesbare Handlungsdialoge vorhanden

### NAECHSTE SCHRITTE
1. Steuercodes benennen (\`{00}\` = Zeilenumbruch ist wahrscheinlich; durch
   Vergleich mit den Bildschirmzeilen des Spiels bestaetigen).
2. Skip-Randfall im Decoder nachbilden (stale r1) -> letzte falsche Symbole.
3. Woerterbuch-Referenzen aufloesen (Diko-Basis + 10-Bit-Index).
4. Dann: Uebersetzung + Encoder (Baeume je Kontext, 255-Byte-Limit) +
   In-place-Patch.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.179 dokumentiert.');
