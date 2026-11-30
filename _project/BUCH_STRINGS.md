# Buch-Texte: QUELLE GEFUNDEN — Stringtabelle + 10-Bit-Codec

Stand 28.11.2026 (2. Analyse-Sitzung zum Item-Buch).
Reine statische Analyse (Disc + Ghidra). Ergänzt `BUCH_ANALYSE.md` §10 (Schrift) um
den fehlenden Punkt: **wo die Texte liegen und wie man sie übersetzt.**

**Kurzantwort:** Die Item-Texte stehen als **längenpräfigierte Records mit 10-Bit-gepackten
Zeichencodes** in `PROGRAM.004` ab **RAM `0x2B66B4`** (Datei `0x246B4`).
228 Records, 3860 B. Der Buch-Renderer holt Name und Beschreibung über
**Record-Index `0x4F + Itemtyp`** bzw. **`0x76 + Tabelle[Itemtyp]`**.
Die Schrift ist die bereits bewiesene 8×12-Schrift (`0x15774`), die Umlaut-Codes
(`0x5B…0x60`, `0x7B`) liefert das vorhandene `_tools/font_umlauts.js`.

Damit ist **alles vorhanden**, um das Buch zu übersetzen; ein vollständiger
deutscher Item-Satz ist in `_work/buch_de_items.json` enthalten und baut
verifiziert (`_work/buch_PROGRAM004.bin`, 3850/3860 B, 228/228 Records korrekt).

---

## 0. Warum die bisherigen Suchen negativ waren

Der Text ist **kein** Byte-Text. Er ist **10 Bit pro Zeichen, MSB-first** gepackt.
Damit ist jedes Zeichen um 2 Bit verschoben: ASCII-Muster, 16-Bit-Muster, XOR- und
Shift-Scans können nicht treffen, LZSS/Huffman erst recht nicht.
Zusätzlich ist die **Glyphenreihenfolge der Schrift nicht ASCII** (Ziffern zuerst,
siehe §2) — auch deshalb sah ein „fast-ASCII“-Ansatz falsch aus.

---

## 1. Die Stringtabelle

| | |
|---|---|
| RAM | **`0x2B66B4`** |
| Datei-Offset | **`0x246B4`** (= RAM − `0x292000`) |
| Länge | **3860 B** (`0x2B66B4 … 0x2B75C7`), EU exakt voll |
| Records | **228** (Index `#0 … #227`, Reihenfolge = Position) |
| Ende | bei RAM `0x2B75C8` beginnt der 16-Bit-Block mit „Yes“ |

### Record-Format

```
[u8  byteLen] [byteLen Bytes Nutzdaten]
```

* Nutzdaten = **`floor(byteLen*8 / 10)` Zeichencodes à 10 Bit**, **MSB-first**,
  fortlaufend über die Bytes (kein Alignment, kein Padding zwischen Records).
* Ein Record mit `byteLen == 0` beendet den Durchlauf.
* `byteLen` ist immer das Minimum `ceil(n*10/8)` — es gibt **keine** Polsterbits
  innerhalb eines Records (nur am Ende 0…6 unbenutzte Bits).
* Die Record-**Position** ist die Identität: Index `k` = der `k`-te Record im
  Durchlauf. Es gibt **keine** Zeigertabelle.

### Beweis (Codec)

Ghidra, `PROGRAM.004`, String-Stream:

```c
// FUN_002a3d1a  (0x2A3D1A) - Record anspringen, Index in param_2
pb = *stream;                                  // Tabellenbasis
while (true) { b = *pb; param_2--; if (param_2 < 1) break; pb += 1 + b; }
stream[2] = pb + 1;                            // Datenanfang
stream[3] = DAT_002a3d4a;                      // = 0x0080  (Bitmaske)
stream[4] = FUN_002a3d4c(b * 8, stream[1]);    // = (b*8)/10  -> Zeichenzahl

// FUN_002a3d50  (0x2A3D50) - naechstes Zeichen
uVar3 = stream[3]; iVar4 = uVar3 >> 1; stream[3] = iVar4;
if (iVar4 == 0) { stream[3] = 0x0080; stream[2]++; }      // naechstes Byte
uVar2 = ((*pByte & uVar3) != 0) | (uVar2 << 1);           // MSB-first sammeln
```

Die Bitmaske startet bei `0x0080` und läuft `0x80,0x40,…,0x01` — also **8 Bit pro Byte,
MSB zuerst**, Zeichen 10 Bit. `FUN_002a3d4c` = `0x2A66E4` (Division).

**Rundlauf-Test:** `node _tools/r705a.js roundtrip` → dekodiert und re-enkodiert alle
228 Records **byte-identisch** (228/228). Damit sind Bitreihenfolge, Längenregel und
Zeichenzuordnung bewiesen.

### Beispiel

```
RAM 0x2B6A90  Datei 0x24A90   Record #91
  0C | 10 86 C1 D4 65 08 05 21 BC 73 19 40      byteLen = 12 -> 9 Zeichen
  -> 10-Bit-Codes: 42 6C 75 65 20 52 6F 73 65
  -> "Blue Rose"                                (42='B' ... 20=Leerzeichen)
```

Record #129 (die Beschreibung zu „Blue Rose“) liegt bei RAM `0x2B6D9F`,
`byteLen = 0x39 = 57` → 45 Zeichen = `Mysterious␀flower which␀only blooms␀in Lavian`.

**Gegenprobe an der FR-Disc:** `_work/fr_PROGRAM004.bin` hat dieselbe Tabelle ab
`0x246B4`, dekodiert sauber französisch (`#91 = "Rose bleue"`, `#129 = "Étrange
fleur propre à Lavian"`). Die Record-**Längen sind dort anders** (z. B. `#95`
EU 22 B → FR 25 B) — die Tabelle wurde also für die FR-Lokalisierung komplett neu
gebaut. Das ist der Beweis, dass Umschreiben erlaubt ist (siehe §5).

---

## 2. Der Zeichencode (Glyphenreihenfolge)

Die 8×12-Schrift hat 94 Glyphen für die Codes `0x21…0x7E`, aber **nicht in
ASCII-Reihenfolge**: die Ziffern stehen vorn. Abbildung `code → Zeichen`
(`i = code − 0x21`):

| i | Code | Zeichen |
|---|---|---|
| 0 … 9 | `0x21…0x2A` | `0 1 2 3 4 5 6 7 8 9` |
| 10 … 24 | `0x2B…0x39` | `! " # $ % & ' ( ) * + , - . /` |
| 25 … 31 | `0x3A…0x40` | `: ; < = > ? @` |
| 32 … 93 | `0x41…0x7E` | ASCII `A…Z`, dann `[ \ ] ^ _` + Backtick, dann `a…z { \| } ~` |

Also `code = ASCII` für `0x41…0x7E`; darunter ist es die umsortierte Folge
„Ziffern, `0x21…0x2F`, `0x3A…0x40`“.

Belege: `_work/font8x12.png` (Glyphenübersicht, Zeile 1 zeigt `0123456789!"#…@`),
`node _tools/r704a.js <datei> 0x21 0x40`.
Sauberster Einzelbeweis ist Record **#117** – derselbe Record mischt beide Regeln:

```
Codes: 0x22 0x21 0x21 0x20 0x50 0x6F 0x69 0x6E 0x74 0x73
Text :  1    0    0    ' '  P    o    i    n    t    s      -> "100 Points"
```

`0x22/0x21` sind also die **Ziffern** 1/0 (Glyph 1 bzw. 0), während `0x50…`
normales ASCII ist. Ein reiner ASCII-Ansatz liest an dieser Stelle „"!! Points“.

**Sonderzeichen / Steuerzeichen** (alle `< 0x21`):

| Code | Bedeutung |
|---|---|
| `0x20` | Leerzeichen — Sonderfall im Zeichner: **+8 px**, keine Glyphe |
| `0x00` | **harter Zeilenumbruch** (Zeilen werden nicht automatisch umbrochen!) |
| `0x0F` | **weicher Umbruch** (Nullbreite; markiert eine erlaubte Umbruchstelle, z. B. „Kapitäns␏schlüssel“) |
| `0x01` … `0x1F` | weitere Steuerfälle, Tabelle RAM `0x294384` (Sprungtabelle, 0x21 Einträge à u16) |

### Schrift-Metrik

* Glyphendaten: Datei **`0x15774`** (RAM `0x2A7774`), 12 B/Glyph, 1 bpp, 8×12,
  Descriptor RAM **`0x2A774C`**.
* Breitentabelle: Datei **`0x15BDC`** (RAM `0x2A7BDC`), 1 Byte je Glyph
  (= Descriptor-Feld `+0x0C`). Zeichenvorschub = **Breite + 2 px**, Leerzeichen 8 px.
* `FUN_002a2ca0` (RAM `0x2A2CA0`) ist der Glyphen-Blitter; er liest
  `+0x00 w`, `+0x02 h`, `+0x04 bpp`, `+0x06 firstChar`, `+0x08 Daten`,
  `+0x0C Breitentabelle`, Glyph-Adresse = `(code−first) * w*h*bpp / 8`.

Damit lässt sich die Textbreite exakt vorhersagen — `_tools/r705a.js` macht das
(`widths`, `check`).

---

## 3. Der Code-Pfad (Beweis, dass es die Buchtexte sind)

```
FUN_0029D004 (RAM 0x29D004)  "Item-Name + Beschreibung zeichnen"
   r12 = obj + 0x54                          ; Textobjekt
   FUN_0029DB40(1)                           ; Seitenrahmen
   FUN_0029ECA0(r12)                         ; Textobjekt auf 8x12 initialisieren
   byte[r12+0x4C] |= 0x10
   if (param_2 >= 0) {
     FUN_002a2ED0(r12, 0x68, 0x0E)                    ; Position Name  (x=104, y=14)
     FUN_0029DEC0(0x2B66B4, 0x4F + typ, 0x0A)         ; NAME   <-- Record 0x4F+typ
     FUN_002a2ED0(r12, 0x68, 0x2A)                    ; Position Beschr. (x=104, y=42)
     FUN_0029DEC0(0x2B66B4, 0x76 + byte[0x29FE02+3*typ], 0x0A)  ; BESCHREIBUNG
   } else { ... nur Platzhalter ... }
```

`param_2` ist der **Itemtyp 0…0x27**. Die Zuordnung:

| | |
|---|---|
| Name | Record **`0x4F + typ`** (79 + typ) |
| Beschreibung | Record **`0x76 + byte[0x29FE02 + 3*typ]`** (118 + Wert) |
| 3-Byte-Tabelle | Datei **`0xDE02`** = RAM `0x29FE02`, Eintrag `[descDelta][?][?]` |

Probe (drei unabhängige Treffer):

| typ | Name-Record | descDelta | Beschreibungs-Record |
|---:|---|---:|---|
| 0 | #79 „Meat“ | `0x01` | #119 „Eat to regain HP“ |
| 1 | #80 „Captain's Key“ | `0x02` | #120 „Key to the Captain's Cabin“ |
| 12 | #91 **„Blue Rose“** | `0x0B` | #129 **„Mysterious flower which only blooms in Lavian“** |

Der Aufruf von `FUN_0029D004` kommt aus der Seitentabelle bei RAM `0x2991E8`.
Verwandte Seiten-Handler derselben Ebene stehen in der Tabelle ab RAM `0x2998B0`
(`0x29D0B8`, `0x29D0E0`, `0x29D158`, `0x29D108`, `0x29E244`, `0x2A0F60`).

Weiterer Pfad (Zeichenausgabe):

```
FUN_0029DEC0(ctx, recordIndex, bitsPerCode)          ; 0x29DEC0, nur ein Thunk
  -> FUN_002948EC(state=0x2D02C0, ctx, index, bits)  ; 0x2948EC
       FUN_002a3d14 / 0x2A3D1A / 0x2A3D50            ; Stream oeffnen / Zeichen holen
       Schleife: FUN_0029432C(state, code)           ; 0x29432C Zeichen-Engine
                    -> FUN_002a2ca0 (Glyph zeichnen, 8x12)
```

`0x2D02C0` ist das Textobjekt im WRAM-L (Screen-Struktur `0x2D026C` + `0x54`),
`ctx = 0x2B66B4` ist die Stringtabelle — als **absolute Konstante** im Code
(13 Literal-Slots), sie darf **nicht verschoben** werden.

**Konsequenz für die Übersetzung:** Wird Record `#91` geändert, ändert sich
automatisch „Blue Rose“ im Buch (und überall sonst, wo dieser Record benutzt wird).
Es ist **kein** Code-Patch nötig, nur Daten.

---

## 4. Layout-Vorgaben (aus den Originaltexten gemessen)

* Beschreibung: 2…5 Zeilen, **harte Umbrüche** (`0x00`) sind Pflicht.
  Breiteste Originalzeile: EU **140 px**, FR **136 px** → **Ziel ≤ ~145 px**.
  (Der Zeichner klippt erst an der Canvas-Breite; mehr als ~150 px läuft
  optisch aus dem Textkasten.)
* Name: 1…2 Zeilen, in EU bis **219 px**, in FR bis **251 px** breit → Ziel ≤ ~220 px.
* Zeichenzahl allein ist kein Maß (proportional); `_tools/r705a.js check` rechnet
  die Pixelbreite aus.

---

## 5. Ist das patchbar? Grenzen und Platz

**Ja** — reine Datenänderung, kein Code nötig. Aber der Platz ist knapp:

```
0x2B66B4 ┌──────────────────────────────────────────┐
         │ 228 Records, EU: exakt 3860 B            │  <- Tabellenplatz
0x2B75C8 ├──────────────────────────────────────────┤
         │ 16-Bit-Textblock "Yes"(0x0059...), "No", │  <- NICHT anfassen
         │ ": " ... (absolut referenziert!)         │
0x2B75DC ├──────────────────────────────────────────┤
         │ 16-Bit-Offset-Tabelle + Folgedaten       │
         └──────────────────────────────────────────┘
```

* **Harte Grenze: 3860 B** (`0x2B66B4…0x2B75C7`). Bei `0x2B75C8` beginnt der
  16-Bit-Block, dessen Strings **absolut** adressiert werden
  (Literale RAM `0x294C14` → `0x2B75D0` „No“, `0x2946F8` → `0x2B75D6` „: “).
  Wer darüber hinauswächst, zerstört sie.
* Die Record-**Reihenfolge und -Anzahl muss gleich bleiben** (Indizes sind Positionen).
  Einzelne Records dürfen aber **länger/kürzer** werden — genau das hat FR gemacht.
* **Platzbeschaffung** (nötig, weil Deutsch ~ länger ist): Records kürzen, die im
  Buch/Spiel nicht sichtbar sind. In `_work/buch_de_compact.json` sind das der
  Hardware-Fault-Registerdump (`#167…#187`) und die Exception-Texte (`#188…#198`):
  **31 Records, −176 B**. Die deutschen Item-Texte brauchen **+166 B**, bleiben also
  **10 B Reserve**. Wer die Debug-Texte nicht anfassen will, muss stattdessen die
  deutschen Texte kürzen (oder die FR-Methode aus §5 nehmen).
* **Nicht** empfehlenswert: Tabelle verschieben (13 Literal-Slots von `0x2B66B4`)
  oder in den Nullbereich `0x2C4289…0x2D0000` (48 KB) legen — der Bereich wird von
  `0x2B8190`/`0x2B8D80…`-BSS-Nutzung umschlossen und ist nicht als frei bewiesen.
  FR hat stattdessen die Folgedaten um 19 B verschoben und dabei zwei Literale
  gepatcht (`0x2946F8`: `0x2B75D6`→`0x2B7FB8`, `0x294C14`: `0x2B75D0`→`0x2B7FCC`) —
  möglich, aber ein zweiter, größerer Eingriff.

---

## 6. Patch-Anleitung

### 6.1 Umlaute in die Schrift

Nichts zu tun: `_tools/font_umlauts.js` patcht bereits **beide** Schriften und
belegt genau die Codes, die die Buchtexte brauchen:

| Code | Zeichen | vorher (ungenutzt) |
|---|---|---|
| `0x5B` | ä | `[` |
| `0x5C` | ö | `\` |
| `0x5D` | ü | `]` |
| `0x5E` | ß | `^` |
| `0x5F` | Ä | `_` |
| `0x60` | Ö | `` ` `` |
| `0x7B` | Ü | `{` |

Frei bleiben `0x7C` `|`, `0x7D` `}`, `0x7E` `~`. **Keiner** der Codes
`0x5B…0x60` oder `0x7B…0x7E` kommt in den 228 Records der EU-Tabelle vor
(vollständiger Codescan: benutzt werden nur `0x00`, `0x0F`, `0x20…0x2A`, `0x31`,
`0x34`, `0x36…0x38`, `0x3A`, `0x3F` sowie `0x41…0x5A` und `0x61…0x7A`).

### 6.2 Texte schreiben

`_work/buch_de_items.json` — ein Objekt `translations` mit `"<Record>": "<Text>"`.
Im Text:

* `\u2400` = harter Umbruch (Code `0x00`), `\u240F` = weicher Umbruch (Code `0x0F`)
* Umlaute **direkt** als `ä ö ü ß Ä Ö Ü` (werden auf `5B…60/7B` abgebildet)

### 6.3 Bauen

```
node _tools/build_buch_de.js
#   --base=<PROGRAM.004>   Basisdatei (Default _work/PROGRAM004.bin)
#   --out=<datei>          Zieldatei  (Default _work/buch_PROGRAM004.bin)
```

Das Skript

1. liest die 228 Records, ersetzt die übersetzten,
2. enkodiert neu (`byteLen = ceil(n*10/8)`), prüft die 3860-B-Grenze,
3. prüft jede Zeile auf ≤ 150 px und ≤ 6 harte Umbrüche,
4. setzt die Umlaut-Glyphen (`font_umlauts.js`, idempotent),
5. schreibt die Datei und **liest sie zur Kontrolle neu ein** (228/228).

### 6.4 Einbau in den Release

`_tools/build_de.js` baut aus dem Original-Track direkt `_work/de_track1.bin`
und schreibt dort `D_SAVIOR/PROGRAM.004` hinein (es liest das Modul über
`loadDisc()` aus der Disc, nicht aus `_work/PROGRAM004.bin`).

Deshalb **nach** `build_de.js` die Buch-Tabelle in den fertigen Track schreiben:

```
node _tools/build_buch_de.js --track=_work/de_track1.bin --out=_work/buch_PROGRAM004.bin
```

`--track=` liest `D_SAVIOR/PROGRAM.004` über `_tools/iso_fs.js` aus dem Track,
baut die Tabelle, setzt die Umlaut-Glyphen und schreibt das Modul **an Ort und
Stelle** zurück (Bytes `0x246B4…0x255C7` + Glyphen; Rest byte-identisch,
Länge unverändert). Zusätzlich wird `--out=` als Einzeldatei abgelegt.

Reihenfolge ist wichtig: `build_de.js` schreibt die Huffman-Bäume ab `0x255DC`,
also **hinter** dem Tabellenplatz — die Buch-Tabelle darf dort nichts anfassen
und tut es auch nicht (harte Grenze 3860 B, §5).

### 6.5 Prüfen

```
node _tools/r705a.js items  <datei>     # Item-Tabelle (Typ, Name, Beschreibung)
node _tools/r705a.js list   <datei>     # alle 228 Records
node _tools/r705a.js check  _work/buch_de_items.json   # Laengen/Breiten
node _tools/r708a.js "Blaue Rose" <datei>              # Glyphenrendering (ASCII)
```

---

## 7. Ergebnis: fertige deutsche Item-Texte

`_work/buch_de_items.json` enthält **alle 40 Item-Namen und alle 23
Beschreibungs-Records** (Records #79…#141). Build-Log:

```
Records: 228   geaendert: 93
EU-Tabelle: 3860 B   neu: 3850 B   Limit: 3860 B
Kontrolle: 228/228 Records korrekt neu dekodiert
Reserve bis RAM 0x2b75c8: 10 B
```

| Typ | Name | Record | Beschreibung | Record |
|----:|---|---:|---|---:|
| 0 | Fleisch | #79 | Essen stellt / KP wieder her | #119 |
| 1 | Kapitäns · schlüssel | #80 | Schlüssel zur / Kapitänskajüte | #120 |
| 2 | Schokolade | #81 | Tausch gegen / anderen Artikel | #121 |
| 3 | Flasche | #82 | Tausch gegen / anderen Artikel | #121 |
| 4 | Magazin | #83 | Tausch gegen / anderen Artikel | #121 |
| 5 | Bilanium | #84 | Rätselhaftes / Energieobjekt | #122 |
| 6 | Notausgangs · schlüssel | #85 | Zum Notausgang / von J.J. City | #123 |
| 7 | JLO-Schlüssel | #86 | JLO-Schlüssel | #124 |
| 8 | Flüssig · stickstoff | #87 | Auf Bilan / sprühen, um / sein Ich zu / zeigen | #125 |
| 9 | Gittertor · schlüssel | #88 | Schlüssel zum / Flur von / Deadman | #126 |
| 10 | JLO-Ausweis | #89 | Weist JLO- / Mitglieder / aus | #127 |
| 11 | Woudas · Tagebuch | #90 | Tagebuch von / Wouda, dem / legendären / Ritter | #128 |
| 12 | **Blaue Rose** | #91 | Geheimnisvolle / Blume, die nur / in Lavian / blüht | #129 |
| 13 | Totenschlüssel | #92 | Schlüssel zum / Flur von / Deadman | #126 |
| 14 | Menschen · schlüssel | #93 | Schlüssel zum / Flur von / Deadman | #126 |
| 15 | Schlüssel zu · den Ruinen | #94 | Schlüssel mit / alten Lavian- / Inschriften | #130 |
| 16 | Rolle von · Lavian | #95 | Rolle mit / alten Lavian- / Inschriften | #131 |
| 17 | Kupferring | #96 | Geheimer Ring, / der sich / unnatürlich / kalt anfühlt | #132 |
| 18 | Goldring | #97 | Geheimer Ring, / der im Dunkeln / leuchtet | #133 |
| 19 | Silberring | #98 | Geheimer Ring, / der sich / unnatürlich / warm anfühlt | #134 |
| 20 | Wächter · tagebuch 1 | #99 | Kurts / Tagebuch | #135 |
| 21 | Wächter · tagebuch 2 | #100 | Kurts / Tagebuch | #135 |
| 22 | Docs · Tagebuch | #101 | Docs Tagebuch | #136 |
| 23 | Alibabas · Tagebuch 1 | #102 | Alibabas / Tagebuch | #137 |
| 24 | Alibabas · Tagebuch 2 | #103 | Alibabas / Tagebuch | #137 |
| 25 | Silberschlüssel | #104 | Geheimer / Schlüssel, der / sich warm / anfühlt | #138 |
| 26 | Kanalschlüssel | #105 | Schlüssel zum / Kanalschacht | #139 |
| 27 | Durchgang | #106 | Zum Senken der / Zugbrücke | #140 |
| 28…33 | Wandschlüssel (6×) | #107…#112 | Schlüssel mit / alten Lavian- / Inschriften | #130 |
| 34…36 | Goldschlüssel (2×), Friedhofs · schlüssel | #113, #114, #115 | Geheimer / Schlüssel, der / im Dunkeln / leuchtet | #141 |
| 37 | Burgschlüssel | #116 | Schlüssel zum / Flur von / Deadman | #126 |
| 38 | 100 Punkte | #117 | No Data (Sonderfall) | #197 |
| 39 | Kein · Gegenstand | #118 | (Sonderfall) | #142 |

(`·` = weicher Umbruch `0x0F`, `/` = harter Umbruch `0x00`.)

Glyphenprobe, gerendert mit der echten 8×12-Schrift aus dem gepatchten Modul
(`node _tools/r708a.js "Blaue Rose" _work/buch_PROGRAM004.bin`):

```
|## ##    ##                                  ## ###
|###  #   ##                                  ###   #
|##  #    ##   ####   #   ##    ###           ##   #     ###    ####    ###
|######   ##  #   ##  #   ##   ## #           ##  #     ##  #  ##      ## #
|##    #  ##    ####  #   ##  ## #            ####     ##   #   ###   ## #
|##    #  ##   #  ##  #   ##  ###  #          ##  #    ##   #     ##  ###  #
|##   #   ##  #  ###  #  ###  ##  #           ##   #   ##   #  #  ##  ##  #
|#####    ##   ## ##  ### ##   ###            ##    #   ####    ###    ###
```

### Was noch nicht übersetzt ist (nicht Buch)

Die Tabelle enthält auch Charakternamen (`#0…#78`), Ortsnamen (`#148…#166`) und
Menü-/Speicherbildschirm-Texte (`#199…#227`). Sie sind **nicht** Teil der
Buch-DATA-Seite und wurden hier nicht angefasst (die Menü-Übersetzung läuft über
einen anderen Weg, siehe `BUCH_HANDOFF.md`).

---

## 8. Werkzeuge dieser Sitzung

| Datei | Zweck |
|---|---|
| `_tools/r700a.js` | Hexdump + Pointer-Auflösung im Modul (RAM- und Datei-Adressen) |
| `_tools/r701a.js` | Suchlauf über alle Offsets nach 10-Bit-Records (Textdetektor) |
| `_tools/r702a.js`, `r703a.js` | sequentieller Record-Walker (mit/ohne Index) |
| `_tools/r704a.js` | 8×12-Glyphen als ASCII-Kunst (Code → Bild) |
| **`_tools/r705a.js`** | **Codec + CLI**: `list`, `items`, `dump`, `check`, `apply`, `roundtrip`, `widths` |
| `_tools/r706a.js` | Budgetanalyse der Tabelle (wer belegt wie viel) |
| `_tools/r707a.js` | Literal-Scan: welche Code-Literale zeigen in einen RAM-Bereich |
| `_tools/r708a.js` | Text mit der echten 8×12-Schrift rendern (ASCII) |
| **`_tools/build_buch_de.js`** | **baut die deutsche Tabelle ein** (inkl. Prüfungen, idempotent) |
| `_tools/ghidra/DECOMP2.java` | Funktion erzwingen + dekompilieren (bestehend) |
| `_tools/ghidra/DISASM.java`, `LISTING.java`, `XREF2.java`, `FUNCLIST.java`, `BLOCKS.java` | neue Analyse-Helfer (Löcher schließen, Literale auflösen, Referenzen) |
| `_work/buch_de_items.json` | deutsche Item-Texte (Quelle für den Build) |
| `_work/buch_de_compact.json` | Kürzungen der unsichtbaren Debug-Records (Platz) |
| `_work/buch_tabelle_eu.txt`, `_work/buch_items_eu.txt`, `_work/buch_items_de.txt`, `_work/buch_tabelle_de.txt`, `_work/buch_code_map.txt` | Daten-Dumps (UTF-8) |
| `_work/buch_PROGRAM004.bin` | gebautes Ergebnis (3850/3860 B) |

Reproduktion komplett:

```
node _tools/r705a.js roundtrip          # Codec-Beweis 228/228
node _tools/r705a.js items              # EU-Texte
node _tools/build_buch_de.js            # baut _work/buch_PROGRAM004.bin
node _tools/r705a.js items _work/buch_PROGRAM004.bin     # deutsche Texte
node _tools/r705a.js roundtrip _work/buch_PROGRAM004.bin
```

---

## 9. Offene Punkte / Hinweise

1. **Itemtypen 37…39** lesen ihre Beschreibungsnummer aus dem letzten Tabellenbyte
   bzw. aus dem ersten Byte der folgenden Funktion (`0x29FE71`). Die 3-Byte-Tabelle
   `0x29FE02` deckt sauber `typ 0…36` ab; 37…39 sind Sonderfälle. Für die Übersetzung
   ist das ohne Belang (Name/Beschreibung werden trotzdem korrekt gefunden), sollte
   aber nicht als „40 Items“ in die Doku wandern.
2. **Zeilenumbruch ist Handarbeit.** Es gibt keine automatische Umbrechung; jede
   Beschreibung braucht `0x00` an den gewünschten Stellen, sonst läuft die Zeile aus
   dem Kasten.
3. **Der weiche Umbruch `0x0F`** wird von der Engine nur als Umbruchstelle markiert
   (Nullbreite). Er ist bei langen Namen sinnvoll, kostet aber 2 B.
4. Wer mehr Platz braucht, kann statt der Debug-Kürzungen auch die FR-Methode
   (Folgedaten verschieben + 2 Literale patchen) nehmen; das ist in §5 beschrieben,
   aber ein zweiter Eingriff und wurde hier nicht gebaut.
5. Der Test im Spiel (Buchtest19) steht noch aus — er ist der einzige verbleibende
   Schritt, und zwar mit einer **frisch gebooteten** Disc + Memory-Card-Spielstand
   (siehe `BUCH_HANDOFF.md`, „Wichtig fuer Tests“).
