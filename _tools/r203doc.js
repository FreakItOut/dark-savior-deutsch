const fs = require('fs');
const txt = `

## R.197 KAPITEL 1 VOLLSTAENDIG UEBERSETZT

- **507: 1024/1024 Eintraege** deutsch (100 %).
- Gesamt: **1373/2816 (48,8 %)** - 508: 208, 509: 38, 517: 103.
- QA (r202b.js): 0 Satzzeichen-Abweichungen bei 1373 Eintraegen.
- Gefundene Fehler im Lauf: "frass" statt "frass" (ss-Regel), einzelne
  !/?-Verwechslungen - alle automatisch aufgespuert.

### Die Baum-Huerde (wichtig)
Alle vier Kapitel teilen EINEN Huffman-Baumsatz. Messung mit 1372
Uebersetzungen:

   507 nur Englisch (rebuild):       42.602 B   (41 B frei)
   507 mit 910 deutschen Eintraegen: 44.013 B   (1.410 B zu gross)

Der gemischte Baumsatz muss zwei Sprachen bedienen; die noch englischen
Eintraege werden teurer, je mehr Deutsch im Korpus ist. Deshalb kann der
Auto-Fit in dieser Phase nur ~120 deutsche Eintraege aktiv lassen.

Sobald alle vier Kapitel uebersetzt sind, ist der Baumsatz
deutsch-optimiert (3,47 Bit/Symbol) und der Patch wird KLEINER als das
Original - dann greift der Auto-Fit nicht mehr.

### Auto-Fit neu
Rastersuche 100 % -> 0 % in 1-%-Schritten, Prioritaet nach Platzgewinn,
Menues geschuetzt, plus Sicherheitsnetz (niemals ueberlaufend schreiben).

### Naechster grosser Schritt
508 (816 offen), 509 (218), 517 (409). Danach: Baeume pro Kapitel
(Loader-Konstante 0x2B75DC -> bankinterne Adresse) als Option, damit
Zwischenstaende schon vollstaendig deutsch sein koennen.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.197 dokumentiert.');
