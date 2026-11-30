// r30doc.js — R.30-Nachtrag an die REVISION anhängen
const fs = require('fs');
const txt = `

## R.30 NACHTRAG (Session-Ende): die 0f-Tile-Auflösung = weiterhin offen
- **Getestet und ausgeschlossen:** die direct-4bpp-Formel (tile=(0xf00+lo)*32)
  in 504/505/506/FR.056; die 2bpp-Formel (16 B/Tile) in 056/011 EU+FR;
  die 1bpp-12x12-Theorie (492 = SMDV-Systemfile!); die 2-Tile-Paare.
- **Gesichert:** die [0f][lo]-Listen mit +0x12-Stride = die Wort-Glyphen der
  Szenen (EU-Liste = 7 Zellen, FR-Liste = 6 — die Sprach-Glyphsets!);
  0BOOT@400002 = die allgemeine (lo,page)-Directory (3000 Einträge,
  die Seiten 00-ff verteilt, EU=FR identisch).
- **Die nächste Session-Angriffe (priorisiert):**
  (a) die 0f-Bank = möglicherweise im VDP1-VRAM-Layout: die (page,lo) =
      die VRAM-Adressen — die 391170-Files als VRAM-Dumps interpretieren
      und die 0f-Region systematisch durchrechnen (die Skalierungs-Varianten);
  (b) der Emulator-VRAM-Dump (Yaba-Debugger): das W-Tile direkt aus VRAM
      lesen = die Quelle + die Adresse = eindeutig;
  (c) die 60-Screenshots + die 514-@181-Region: die Satzgrenzen per
      Längen-Fingerprint fixieren und die Glyph-Reihenfolge mit dem
      bekannten Englisch abgleichen (die Index-Folge = die Wörter!).
- **Der User-Korpus:** C:\\Users\\FreakItOut\\Pictures\\Screenshots\\ (60 BMPs,
  die Intro-Dialoge in Spielfolge).
- **Die Disc:** SHA d85630b4... = Phase 3+4 (spielbar, getestet).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.30 angehängt.');
