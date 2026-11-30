// r36doc.js — R.36: der Session-Abschluss mit dem ehrlichen Stand + dem präzisen Übergabe-Paket
const fs = require('fs');
const txt = `

## R.36 SESSION-ABSCHLUSS: der ehrliche Stand + das Übergabe-Paket
- **Die Garian-Rohsuche in 507** (155 FR / 157 EU Treffer) = False-Positive-
  dominiert (die 6-B-Fenster in 43 kB = statistisch) und die EU/FR-Paare =
  verschluesselt divergierend → **der Text = in Records verpackt, die
  Record-Struktur von 507 = zuerst zu dekodieren** (der 514-style-Parse:
  die [type][...]-Records + die Zeilen-Structur kartieren!).
- **Der gesicherte Wissensstand (die 3 Sessions):**
  1. Die Bios-Font-Theorie: die In-Game-Dialoge = ASCII-only (umlautfrei!).
  2. Die Dialog-Datei = PROGRAM.507 (die EU-basiert; die FR = 99,6 % der
     Dialog-Zonen neu geschrieben!).
  3. Die Diff-Zonen: @8134..50902 (42,8 kB Hauptzone), @57304..72524,
     @74785, @78627 — die Cluster-Dumps = _work/fr507_clusters.txt.
  4. Das 60-Screenshot-Korpus = die gesprochenen Texte in Spielfolge.
  5. Die Save-/BIOS-Ebene = uebersetzt und getestet (die Disc = spielbar!).
  6. Die Cutscene-Glyphen (514/515, das [0f][lo]-System) = strukturiert
     bekannt; die DE-Umlaut-Glyphen = fertig (defont_tiles.bin).
- **Der naechste Session-Auftrag (die Kette):**
  1. **Der 507-Record-Parser** (der 514-style): die [type]-Bytes finden,
     die Record-Grenzen kartieren, die Zeilen-Structur rekonstruieren.
  2. Der char-Stream aus den Records extrahieren.
  3. Die FR-Anker ("De quoi...", "Nick: ...Vite...") mit den
     Pattern-Klassen auf dem char-Stream = die Charset-Map.
  4. Der DE-Encoder + die Test-Disc.
- **Die Estimation:** der Schritt 1-2 = eine Session; der Schritt 3-4 =
  eine Session. **Die Story-Uebersetzung = 2 Sessions entfernt.**
- **Die Discs:** die EU-Original / die FR-Referenz / die JP-Referenz /
  die DE-Disc (SHA d85630b4..., Phase 3+4, spielbar).
- **Das Werkzeug-Archiv:** _tools/ = 45+ Tools; das Rosetta-Dokument:
  _work/fr507_clusters.txt (561 kB, die EU/FR-Paare markiert).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.36 angehaengt — das Uebergabe-Paket ist komplett.');
