// r31doc.js — R.31: die 024-Haupttextzone + die finale Session-Doku
const fs = require('fs');
const txt = `

## R.31 DIE HAUPTTEXTZONE GEFUNDEN + DIE BIOS-FONT-THEORIE (Session-Ende)
- **Full-Disc-E-Suche (find_E_all.js, alle 536 Dateien, 4bpp-8x8):** NULL Treffer!
  → **Die Dialog-Font = NICHT als 4bpp-8x8-Tiles auf der Disc!**
- **DIE BIOS-FONT-THEORIE (alle Beobachtungen erklaert):**
  - Die In-Game-Dialoge (die Kuechenszene: "What was that just now?") = der
    Schreibmaschinen-Monospace-Stil = die klassische Saturn-BIOS-Schrift!
  - Die Dialoge = via BIOS-Print-Calls gerendert; die Font = in der KONSOLE
    (der Emulator liefert sie) = NICHT auf der Disc → unsere 506-Writes =
    unsichtbar, die E-Suche = 0 Treffer, ALLES konsistent!
  - **Der FR-Patch = akzentlos, WEIL die BIOS-Font = ASCII-only!**
  - **ZWEI Text-Systeme bestätigt:** (1) die Cutscenes (514/515) = die
    Bitmap-Font [0f][lo]-Referenzen (die FR ê/é = moeglich!); (2) die
    In-Game-Dialoge = die BIOS-Font = ASCII-only = "Loeschen" = die Loesung.
- **Die 60-Screenshots = die BIOS-Font-Dialoge** = ASCII-only zu uebersetzen
  (umlautfrei) — die Umlaute = NUR in den Cutscene-Bitmaps moeglich.
- **EU.024 vs FR.024:** 14 Diff-Cluster; die Region @141100 = die Box-Grafik
  (EU=FR identisch, JP anders — der FR = kopierte die EU-Grafik in die
  JP-Datei!); **das HAUPTCLUSTER = @280770..353592 (72,8 kB Span!)**
  = die Script-/Text-Zone der Szene = DIE naechste Dekodier-Stelle.
- **Die SJIS-Jagd:** 495 @87125, 496 @177834, 505 @20009, 512 @88781+ = die
  SJIS-aehnlichen Runs (die japanischen Reste in den sprachneutralen Files);
  513 = 1044 Runs (die FMV-Untertitel?!).

## R.32 DIE FINALE SESSION-STRATEGIE (der Uebergabe-Stand)
- **Der DE-Pfad = der FR-Pfad, vollstaendig bestätigt:**
  1. Die JP-Rohformat-Dateien als Basis (die EU-Kompression = umgangen!).
  2. Die In-Game-Dialoge = die Text-Zonen in den Szenen-Dateien
     (die 024-Hauptzone @280770+ = das erste Dekodier-Ziel!).
  3. Der Text = ASCII (die BIOS-Font) = umlautfrei = FR-Standard.
  4. Die Cutscene-Texte (514/515) = die [0f][lo]-Glyph-Referenzen
     (die Bitmap-Font = Umlaute moeglich via defont_tiles.bin!).
- **Die naechste Session:** die 024-Hauptzone @280770+ dekodieren (die
  EU-englische Script-Struktur!) → der DE-Script-Encoder → die Story!
- **Alle Werkzeuge:** _tools/ (die 40+ Analyse-Tools); die Discs: EU/JP/FR
  + die DE-Disc (SHA d85630b4...); der User-Korpus: 60 BMPs.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.31 + R.32 angehaengt.');
