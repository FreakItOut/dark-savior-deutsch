// r147doc.js — R.147: DIE ANTWORT — was mit dem Dialogblock passieren muss
const fs = require('fs');
const txt = `

## R.147 DIE ANTWORT: WAS MIT DEM LETZTEN DIALOGBLOCK PASSIEREN MUSS
- **Der Block: PROGRAM.507, Offset 0x1FC4-0xC6D8 (42.772 B)** =
  der Dialog-Script des 507. Eigenschaften (alles verifiziert):
  1. Entropie 7,94 bit/Byte = komprimiert/verschluesselt (kein Text).
  2. Der FR-Patch = hat ihn komplett neu geschrieben (EU^FR = 8,0 bit
     = verschiedene Keys/Inhalte).
  3. Die 507-Pointer im Header (0x2BAFC4 etc.) = zeigen in die
     GELADENE/Dekompierte Struktur (RAM-Adressen 0x2Bxxxx!).
- **DER FR-APPLIER (7 MB HTML) = 284 Records / 5,28 MB, sektor-
  ausgerichtet (2352-B-Schritte!)** = die FR-Dialogsektoren. KEIN
  Codec-Code im Applier (nur base64 der fertigen Bytes).
- **DIE DREI WEGE (der naechste Schritt):**
  1. **Der Decode-Loop im Spielcode:** der 507-Loader (open + decode).
     Der 0BOOT enthaelt die CRI-CPK-1.20-Signatur (1995-10-05!) = die
     Middleware; den 507-Loader disassemblieren (sh2dis.js!) + den
     Decode-Loop (XOR/LZ) nachbauen.
  2. **Dynamisch (der sicherste!):** die SH2 schreibt die dekodierten
     Zeichen IRGENDWOHIN (VDP2-Tiles oder ein RAM-Puffer). Ein
     Write-Log/Debugger im Emulator (oder der Nintendo-Switch/Yaba-
     Debug-Build) oder: den State VOR und NACH einem Typewriter-Tick
     diffen (1 Frame!) -> die frisch geschriebene Stelle = das
     dekodierte Byte!
  3. **Der FR-Rosetta:** die 284 FR-Records aus dem Applier + die
     bekannten franzoesischen Texte (aus dem Spiel/Readme) -> der
     Codec-Check (gleiche Struktur?).
- **PRAKTISCH:** den State _003 (beim Tippen!) vs einen Frame spaeter
  (neuer State) diffen -> die 1-2 NEUEN Bytes pro Frame = die
  dekodierte Zeichenfolge + die Schreibadresse = DER CODEC-ANKER!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.147 dokumentiert!');
