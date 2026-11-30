// r173doc.js — R.173: *** HUFFMAN-BAEUME + DECODER GEFUNDEN ***
const fs = require('fs');
const txt = `

## R.173 *** DURCHBRUCH: BAUMTABELLE + DECODER GEFUNDEN ***

### 1) Die 132-Kontext-Tabelle steht in program.004
\`\`\`
Datei 0x255DC   = RAM 0x002B75DC   = "PTR_DAT_00293A38" (2. Argument des Loaders)
Inhalt: 132 x u16 (0x108 Bytes), sortierte Baum-Offsets, 0x0000 = kein Baum
       014D 0169 018F 01A2 01AB 01BB 01F5 022B 023B 0243 024B 024E 0256 0267 ...
belegt: 116 von 132 Kontexten, leer: 16
min = 0x14D, max = 0x9ED
Baumdaten ab Datei 0x256E4 (Tabelle endet bei 0x256E3)
Kontext 0x83 (Index 131) hat einen Baum bei 0x9ED
\`\`\`
=> **Die "132 entrees de contexte" aus dem Dossier sind genau diese Tabelle.**
Die Baeume liegen **statisch** in program.004 direkt hinter der Tabelle
(0x14D..0x9ED, ~2,2 KB) - sie werden NICHT zur Laufzeit erzeugt.
Warum alle frueheren Suchen scheiterten:
- die Tabelle ist **nicht monoton** (0x0000-Luecken brechen jede Monotonie-Pruefung)
- die Baeume sind **Bit-Strings** (Praefix-Code), keine Knoten-/Laengen-Arrays
- gesucht wurde nach 132 *zusammenhaengenden* u32-Zeigern bzw. Kraft-Summen

### 2) Der Decoder: RAM 0x002A4EE0 (Datei 0x2EE0), 244 B
Vollstaendige Ghidra-Dekompilierung liegt vor. Kern:
\`\`\`c
uVar4 = DAT_002a4fd4;                       // = u16 0x0080  -> Bitmaske, MSB first
pcVar7 = base + *(short *)(base + param_1[5]*2);   // Baum fuer aktuellen Kontext
pcVar8 = pcVar7;
do {
  cVar1 = *pcVar8;
  while (1) {
    uVar2 = cVar1 & uVar5;                  // Bit testen
    uVar5 >>= 1; if (!uVar5) { pcVar8++; uVar5 = 0x80; }
    if (uVar2) {                            // Bit = 1  -> BLATT
        pcVar7 = pcVar7 + iVar6 - 1;
        uVar4 = (*PTR_FUN_002a4fd8)(0x80, 0);        // = FUN_002a686c
        ... 8 Bit aus pcVar7 lesen -> Symbol uVar5
        param_1[5] = uVar5;                 // NEUER KONTEXT = Symbol
        if (uVar5 == param_1[2]) uVar5 = 0xffffffff; // Terminator (0x83)
        return uVar5;
    }
    // Bit = 0 -> INNERER KNOTEN: ein DATENBIT entscheidet links/rechts
    cVar1 = *(char *)param_1[3];            // Datenstrom (Eintragsdaten)
    uVar2 = param_1[4]; param_1[4] = uVar2 >> 1;
    if (!param_1[4]) { param_1[4] = uVar4; param_1[3]++; }
    if ((cVar1 & uVar2) == 0) break;        // Datenbit 0 -> linkes Kind
    ... Rechter Zweig: linken Teilbaum im Bit-String ueberspringen
        (iVar3 zaehlt 0=+1 / 1=-1 bis 0)
  }
} while (1);
\`\`\`
**Baumdarstellung:** Praefix-Bitstring (0 = innerer Knoten, 1 = Blatt, danach
8 Bit Symbol), verankert an \`base + table[context]\`. Der Decoder navigiert
den Bitstring mit den **Datenbits** und liefert pro Aufruf genau ein Symbol;
das Symbol ist zugleich der Kontext des naechsten Aufrufs
(\`param_1[5] = uVar5\`) - genau das im Dossier beschriebene Ordnung-1-Prinzip.

### 3) Das Struktur-Objekt (param_1), gesetzt vom Loader
Der Loader (RAM 0x2958D4) ruft den 8-Byte-Setter RAM 0x2A4E8C:
\`\`\`
[0x00] = 0x002B75DC   Baumtabelle (132 x u16)
[0x04] = 0x002BAFC4   Eintrags-Tabelle (Bankstart; u16-Offsets)
[0x08] = Wert aus Datei 0x1A34 (u16)
\`\`\`
und der **Eintrags-Fetcher RAM 0x2A4E94** (Datei 0x12E94) macht:
\`\`\`
r2 = [0x04]                              ; Bankbasis
r1 = *(u16*)(r2 + index*2)               ; Gruppen-/Eintrags-Offset
r3 = r2 + r1                             ; Eintragszeiger
loop: len = *r3 ; advance (1+len)        ; die [len]-Kette ablaufen
[0x0C] = r3+1                            ; Zeiger auf Huffman-Daten
[0x10] = 0x80                            ; Bitmaske
[0x14] = [0x08]                          ; Startkontext
\`\`\`
=> Damit ist die Kette vollstaendig:
**Bankzeiger -> u16-Offset -> [len]-Walker -> Huffman-Bitstrom -> Decoder
(0x2A4EE0) -> Symbol -> neuer Kontext -> ... bis 0x83.**

### 4) Werkzeug-Stand
- Ghidra 12.2 + Projekt \`_work/ghidraproj\`, Skripte unter \`_tools/ghidra\`
- Funktionslandkarte: \`_work/analysis_funcs.json\`
- Slot-Inventar: \`_work/dialog_entries.json\` (2.816 Slots)
- Baumtabelle: Datei 0x255DC, 132 u16; Baeume 0x256E4..~0x25F00

### 5) NAECHSTER SCHRITT (rein mechanisch)
Den Decoder 1:1 in JS nachbauen (C oben ist vollstaendig), gegen
PROGRAM.507 Eintrag 0 laufen lassen und pruefen, ob englischer Text erscheint.
Danach Encoder (neue Baeume pro Kontext, 255-Byte-Limit) und In-place-Patch.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.173 dokumentiert.');
