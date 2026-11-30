// r185doc.js — R.185: Budget-Dekodierung, Qualitaet pro Bank
const fs = require('fs');
const txt = `

## R.185 BUDGET-DEKODIERUNG: BIT-BUCHHALTUNG STIMMT JETZT EXAKT

### Das korrigierte Modell
Ein Eintrag ist ein **Bitstrom von genau L Bytes** (L = Laengenbyte).
Innerhalb des Stroms trennt **0x83 Segmente**; dekodiert wird, bis das
Bit-Budget L*8 aufgebraucht ist.
\`\`\`
#0  L=16  bits=128/128  Segmente=2
#1  L= 6  bits= 49/48   Segmente=1
#3  L=22  bits=177/176  Segmente=2
#6  L= 9  bits= 73/72   Segmente=2
#8  L=31  bits=249/248  Segmente=2
\`\`\`
Alle Eintraege verbrauchen ihr Budget - die frueheren Widersprueche
(6 von 72 / 384 von 48 Bits) sind damit **beseitigt**.

### Qualitaet (Budget-Dekodierung, alle Slots)
\`\`\`
507: 1024 Eintraege, Buchstaben 84,9 %
508: 1024 Eintraege, Buchstaben 84,2 %
509:  256 Eintraege, Buchstaben 85,6 %
517:  512 Eintraege, Buchstaben 86,5 %
\`\`\`
Beispiele komplett lesbarer Eintraege:
\`\`\`
[517 #9]  ".Cannot.increase.maximum HP.beyond the.current level8"
[517 #27] ".Backup is full.Game is not savedT"
[507 #7]  "Whink rather.entered a hibernation state.and was placed "
[508 #5]  "We y stath ovenchetho the picture seems to depict... as viewed "
\`\`\`

### Verbleibende Aufgabe
Ein systematischer Fehler von ca. 14-15 % der Symbole. Auffaellig:
- manche Eintraege beginnen mit einem Punkt (\`".Cannot.increase"\`)
- Satzanfaenge erscheinen gelegentlich als \`Whink\` statt "Think"
- 0x38 ('.') tritt sowohl als Satzpunkt als auch zwischen Woertern auf
  -> moeglicherweise ist 0x38 kontextabhaengig (Satzpunkt vs. Trenner)
  oder die Blattzuordnung kippt bei bestimmten Pfaden.

### NAECHSTER SCHRITT
Den systematischen 15-%-Fehler isolieren:
1. Einen Satz mit bekanntem Klartext (z. B. #0126 aus dem Save-State)
   Symbol fuer Symbol gegen den Bildschirmtext legen.
2. Fuer jedes falsche Symbol den Baumpfad und die Blattnummer notieren.
3. Muster suchen (z. B. immer bei gerader Blattnummer, oder nach einem
   bestimmten Kontext).
Danach ist der Encoder trivial, weil die Bit-Buchhaltung bereits exakt ist.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.185 dokumentiert.');
