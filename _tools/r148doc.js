// r148doc.js — R.148: Weg 1 (Decode-Loop) — der Loader-Suchstand
const fs = require('fs');
const txt = `

## R.148 WEG 1: DER DECODE-LOOP-SUCHSTAND
- **Gefunden:**
  - Die Boot-Strings "D_SAVIOR" @0x288 + "DS_CDDA" @0x294 = die ISO-Dir-Tabelle.
  - 0BOOT = 416685 B, der Einstieg @0x0 = der SH2-Jump-Table (BRA 0x18).
  - Die 507-Header-Pointer (0x2BAFC4) -> **Load-Adresse 0x2B9000**
    (WRAM-L!) = die 507 wird DORTHIN geladen/dekomprimiert.
  - Die CRI-Strings: "CPK Version 1.20 1995-10-05" @0x7174.
  - Die MSVC-LCG-Konstante 0x343FD = NICHT im Boot -> kein MSVC-rand-XOR.
  - 0x7FFF-Konstanten @0x5e7e/0xf14a/0x16f62/0x1a216... = die Screen-Clips
    (mehrere 3D-Helfer).
- **Die naechsten Anker (frisches Budget):**
  1. Den 507-Open im Boot finden: die ISO-Lookup-Funktion + der Aufruf
     mit "507" (die Datei-ID!). Die Load-Adresse 0x2B9000 + die
     Dekompression = der Loop DAVOR.
  2. ODER der dynamische Anker (Weg 2, der schnellste): 2 States beim
     Tippen im Abstand von 1-2 Frames -> der Diff zeigt die neuen Bytes.
- **Der Fortschritt bleibt:** die Load-Adresse (0x2B9000!) = ein konkreter
  Anker fuer den Debugger/Write-Log.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.148 dokumentiert!');
