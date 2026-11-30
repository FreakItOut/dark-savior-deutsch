// r34doc.js — R.34: die FR.507-Dialog-Zone bestätigt + der Session-Abschluss
const fs = require('fs');
const txt = `

## R.34 DIE DIALOG-DATEI BESTÄTIGT: PROGRAM.507 (der Session-Abschluss)
- **EU↔FR.507 = 4 Cluster:**
  1. **@8134..50902 (42 768 Span, 42 598 diffB = 99,6 %!)** = DIE HAUPTDIALOG-ZONE
  2. @57304..72524 (15 220 Span, 14 670 diffB) = die zweite Dialog-Zone
  3. @74785..75084 + @78627..79243 = die kleinen Zonen
- **Die FR = hat die kompletten Dialog-Zonen neu geschrieben** (99,6 % diff!)
  = der französische Text = in diesen Records; der EU-Text = das Englisch!
- **Die Greedy-Subsequenz-Suche (greedyhunt.js)** = lieferte False-Positives
  (die EU/FR-Treffer an denselben Offsets mit denselben Klassen-Bytes = die
  Struktur-Zufaelle in den identischen Datenzonen) — der Text = tiefer
  verpackt (die Token-/Record-Struktur!).
- **Der Cluster-Dump:** _work/fr507_clusters.txt (561 kB) = die EU/FR-Paare
  mit den Diff-Markierungen = DAS Rosetta-Arbeitsdokument!

## R.35 DER FINALE WEG (die naechste Session = der Charset-Crack!)
1. **Die FR-Anker in den 507-Clustern suchen:** "De quoi as-tu reve ?" und
   "Nick: ...Vite..." = die Pattern-Klassen-Greedy-Suche (greedyhunt.js mit
   den FR-Patterns!) NUR auf der FR-507-Diff-Region @8134..50902.
2. **Die Charset-Map:** die gefundenen Anker-Positionen = die Glyph-Codes
   der franzoesischen Buchstaben → die EU-Position = die englischen Codes →
   **die vollstaendige Code↔Buchstabe-Map**!
3. **Der DE-Encoder:** die deutschen Texte (aus dem 60-Screenshot-Korpus
   abgeleitet!) als die Code-Sequenzen in die 507-Struktur schreiben.
4. **Die BIOS-Font-Grenze:** umlautfrei (der FR-Standard); die Cutscene-
   Glyphen (0f-System) = die Umlaute optional spaeter.
- **Der Fortschritt dieser Session:** die Dialog-Datei = endgueltig
  identifiziert (507!), die Diff-Zonen = adressiert, das Rosetta-Dokument
  = generiert. Der Charset-Crack = ein Anker-Suchlauf entfernt!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.34 + R.35 angehaengt.');
