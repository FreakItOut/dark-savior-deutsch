// r40doc.js — R.40: die Kompressionsbestätigung + der SH2-Pfad = der definitive Schluss
const fs = require('fs');
const txt = `

## R.40 DIE KOMPRESSIONSBESTAETIGUNG (507) + DER SH2-PFAD = DER DEFINITIVE SCHLUSS
- **deltatest.js:** die EU.507-Zone H = 7.90 bits/Byte (die nahe-Max!).
  ALLE einfachen Transformationen = gescheitert: Delta-XOR (7.95),
  Delta-ADD (7.94), XOR-Konstanten (7.90), ADD (7.90), Nibble-Swap (7.90),
  Bit-Reverse (7.90) → **die 507-Daten = STARK KOMPROMIERT (die
  kryptographisch flache Verteilung = die korrekte Kompressions-Signatur!)**
- **Die ausgeschlossenen Formate:** LZSS (alle 72 Varianten, beide
  Fenster-Modelle), die Pixel-Bitmaps (alle Breiten), 1bpp/2bpp, die
  Delta/XOR-Verschlüsselungen. **Der Codec = ein starker proprietärer
  Algorithmus (die Huffman/LZ-Hybrid oder aehnlich).**
- **DER DEFINITIVE WEG = DIE SH2-DISASSEMBLY:**
  1. Der SH2-Disassembler in JS schreiben (die 16-Bit-Instruktions-Set =
     ~100 Opcodes = ~200 Zeilen Code).
  2. Die 0BOOT-Region um die "CPK Version 1.20"-String @29044
     disassemblieren — der Decompressor = die nahegelegene Funktion.
  3. Die Dekompressions-Schleife identifizieren (die typischen Merkmale:
     der Flag-Byte-Read, die Bit-Register-Operationen, die Kopier-Schleifen).
  4. Den Algorithmus in JS replizieren → die 507-Dekompression.
- **Die Abschaetzung:** der SH2-Disassembler = 1 Session; die Code-Trace
  + die Replikation = 1-2 Sessions; der Compressor (der Rueckweg) =
  1 Session. **Die Story-UEbersetzung = 3-4 Sessions entfernt.**
- **Die Alternative bis dahin:** die 514/515-Cutscene-Texte = DE-moeglich
  OHNE Codec (das [0f][lo]-System + defont_tiles.bin = ready!).

## R.41 DIE SESSION-BILANZ (die Codec-Jagd-Session)
- **Bestätigt:** die 507 = STARK KOMPROMIERT (H=7.90, alle einfachen
  Transformationen ausgeschlossen — deltatest.js = der Beweis!).
- **Ausgeschlossen:** LZSS (alle 72 Varianten beider Fenster-Modelle),
  die Pixel-Bitmaps, 1bpp/2bpp, Delta/XOR/ADD/Nibble/Bit-Reverse.
- **Der Codec = stark + proprietär** → die SH2-Disassembly = der
  einzige Weg. Der "CPK"-String = wahrscheinlich Cinepak (das FMV!) =
  NICHT der Daten-Codec — die Daten-Codec-Funktion = woanders in 0BOOT
  (die Suche = über die SH2-Disassembly!).
- **Die REVISION R.1-R.41 = die komplette Chronik. Die Werkzeuge =
  50+ in _tools/. Der User-Korpus (60 BMPs) = gesichert.**
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.40 + R.41 angehaengt. Das Session-Paket ist komplett.');
