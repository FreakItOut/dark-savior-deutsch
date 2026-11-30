# Dark Savior (Sega Saturn) – Deutsche Übersetzung

## Projektziel
Vollständige deutsche Übersetzung von **Dark Savior** (Sega Saturn, EU-Version) auf Basis der
originalen EU-Disc, analog zum erprobten Panzer Dragoon Saga Workflow. Referenz für Analyse und
Textkorrelate ist die französische Fan-Übersetzung von SaviorVGP
(`französische Übersetzung/Appliquer_1.1.3_FRENCH.html`).

## Verzeichnisstruktur
```
Dark Savior Übersetzung/
├── Original_CD/              # Unveränderte EU-Disc (Track 1 + Track 2, .cue)
├── französische Übersetzung/ # FR-Patch-HTML (Referenz)
├── _project/                 # Projektdokumentation
│   ├── README.md             # Diese Datei
│   ├── NOTES.md              # Technische Analysen, Funde, offene Fragen
│   ├── PHASES.md             # Phasenstruktur (Waagerecht nach Phase)
│   ├── metadata.json         # Disc-/Patchinformationen
│   └── text/                 # Übersetzungsdaten
├── Patch_DE/                 # Deutsche Patchbausteine (html-Patcher Zielverzeichnis)
├── _tools/                   # Analyse- und Bauskripte (Node.js)
├── _work/                    # Arbeitsdateien (Korpora, Zwischenablagen)
└── _dist/                    # Disk-Ausgabe (de_track1.bin / de.cue)
```

## Phasenübersicht (Stand: Phase 3)
| Phase | Inhalt | Status |
|---|---|---|
| 1 | Discanalyse ISO9660, FR-Patch-Dekodierung, Korpus, IOF/BAB-Tools | ✔ abgeschlossen |
| 2 | Codec erforschen (Story-Textcodierung) + Genauere Liste Sys-/Menütexte | ◀ folgt |
| 3 | Menü- / Systemtexte übersetzen, German-Patch als Disc | ✔ System-/Menü-Slots gebaut (`_dist/`) |
| 4 | Grafik- / Font-Integration (Umlaute in Font-&Titelgrafiken) | ◀ offen |

Näheres zu Phasen: `_project/PHASES.md`.

## So baust du eine deutsche Disc
```
node _tools/apply_de.js
```
Ergebnis: `_dist/Dark Savior German (Track 1).bin`, `_dist/Dark Savior German (Track 2).bin`,
`_dist/Dark Savior German.cue` + `Patch_De/patch_de_meta.json`.
Der Patch bleibt als UTF8-Bytepatch (Base64-Records) im Stil des französischen Patchers.

## Recherche / Referenzen
- SaviorVGP FR-Patch (HTML mit `const P={...}`): Basis64-at-Offset-Records.
- Shohei-Compiler Hinweise: Fr-Spielsystem scheint on-the-fly zu zeichnen, unübersetzte Strings in
  der Musikliste blieben unverändert.

## 每天 stat
Letzte Änderung siehe `_project/NOTES.md` unten.
