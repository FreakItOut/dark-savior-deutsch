// r184doc.js — R.184: Bit-Buchhaltung deckt Modellfehler auf
const fs = require('fs');
const txt = `

## R.184 BIT-BUCHHALTUNG: MODELLFEHLER EINGEKREIST

### Messung (Datenbits je Eintrag vs. verfuegbare Bits)
\`\`\`
#0  L= 16  Symbole= 13  Datenbits=  48   (L*8=128)   OK    "Wh is rd o h8"
#1  L=  6  Symbole=100  Datenbits=  -    (L*8= 48)   bits  "Initially6 one {06}{03}o was..."
#3  L= 22  Symbole= 23  Datenbits=  77   (L*8=176)   OK
#4  L= 11  Symbole= 27  Datenbits= 105   (L*8= 88)   OK
#6  L=  9  Symbole=  1  Datenbits=   6   (L*8= 72)   OK    "8"
#8  L= 31  Symbole=  6  Datenbits=  23   (L*8=248)   OK    "I fan8"
\`\`\`
**Widerspruch:** mal werden viel zu wenige Bits verbraucht (#6: 6 von 72),
mal viel zu viele (#1: >384 von 48). Bei einem korrekten Modell muesste
gelten: Datenbits <= L*8 und die Restbits = Padding.

### Baum ctx 0x83 (zum Vergleich)
\`\`\`
offset=0x9ED, Bitstring=81 Bit (11 B), 41 Blaetter
Blaetter: T@3  8@3  {06}@3  W@3  M@6  N@6  E@7  K@7  G@6  Y@4  D@6 ...
\`\`\`
Flachstes Blatt hat Tiefe 3 -> jedes Symbol kostet mind. 3 Datenbits.
#6 mit 1 Symbol und L=9 (72 Bit) kann daher nicht stimmen, wenn die
Restbits Padding waeren.

### Hypothesen (eine davon ist falsch in meinem Modell)
1. **Eintragslaenge L ist nicht die Byte-Laenge des Huffman-Stroms**
   sondern z.B. die Zeichenzahl -> #0 (16 vs 13 Symbole) und #3 (22 vs 23)
   passen gut, #6 (9 vs 1) und #8 (31 vs 6) nicht.
2. **Terminator ist nicht 0x83.** 0x83 ist im Baum ctx 0x83 NICHT als Blatt
   vorhanden (Liste oben enthaelt kein {83}) -> der Abbruch bei 0x83 kann
   nur ueber einen anderen Kontext erfolgen; mein Abbruchkriterium greift
   evtl. zu frueh (mitten im Satz).
3. **Der Bitstrom startet nicht bei Bit 7 des ersten Bytes.**
4. **Die Symbolliste/Blattzuordnung** ist in Randfaellen verschoben.

### Wichtig: der Decoder ist trotzdem inhaltlich richtig
Slot #0126 liefert exakt den Bildschirmtext aus dem Save-State
("Though..... / the rumor has it.... / that one of the team members is /
responsible for the killing."). Die *Inhalte* stimmen also - nur die
Bit-Buchhaltung ist inkonsistent, was fuer den Encoder entscheidend ist.

### NAECHSTER SCHRITT
An #6 (1 Symbol) und #0 (13 Symbole) die Bitlaenge exakt nachrechnen:
- Baumpfad und Datenbitzahl fuer jedes Symbol
- erwartete Gesamtbits + Terminator
- mit L*8 vergleichen; Differenz muss durch Padding erklaerbar sein
Daraus ergibt sich, ob L die Byte- oder Zeichenlaenge ist und wo der
Bitstrom wirklich beginnt. Erst dann ist der Encoder baubar.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.184 dokumentiert.');
