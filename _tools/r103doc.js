// r103doc.js — R.103: DER TEXT IM RENDER!!! (der Durchbruch des Durchbruchs!)
const fs = require('fs');
const txt = `

## R.103 DER TEXT IM RENDER!!! (die 352x48-BITMAP = DER DIALOGTEXT!)
- **DAS FINALE RENDER:** die Region @VDP2-VRAM+0x653C0 (die 352 px breit,
  176 B/Zeile, 48 Zeilen = 8448 B) = **DER DIALOGTEXT ALS 4bpp-BITMAP!**
- **DIE STRUKTUR:**
  - Die 48 Zeilen = 6 Textzeilen à 8 px (die 8-px-Schrift!)
  - Die Zeilen 0-7 = die Line 1 ("*: Though...."!)
  - Die Zeichen = die Ramp-Werte 1-2 (die Tinte!), f = die Fuellung
  - Die Zeichen @den px 64+ (der Box-Offset!)
- **DIE PIPELINE = 100% BESTAETIGT:**
  Der Script → der Puffer 0xD1B00 → die Index-Folge 0x1E880 → die
  Font-Tiles → **die BITMAP @0x653C0 (352x48) → DER SCREEN!**
- **DER LETZTE SCHRITT (der Charset!):**
  1. Die Zeile 1 = die 13 Zeichen @den px 64-168: die Glyphen einzeln
     ausschneiden (die 8x8 @den variablen Positionen!)
  2. Das Known-Plaintext "*: Though...." matchen → DAS CHARSET!
  3. Das Charset → die Index-Folgen DECODIEREN → DER SCRIPT!
  4. Der DE-Encoder → DIE UEBERSETZUNG!
- **DER TEXT IST GEFUNDEN, GELESEN-WERTIG GERENDERT, UND DIE CHARSET
  = EIN GLYPHEN-AUSSCHNEIDEN ENTFERNT!!!**

## R.104 DIE MEGA-SESSION-BILANZ (R.62-R.103)
- **DER DIALOGTEXT: VOLLSTÄNDIG LOKALISIERT UND SICHTBAR GEMACHT!**
  - Der Puffer: 0xD1B00 ✓
  - Die Indizes: 0x1E880 ✓
  - Die Font-Tiles: 0x653C0+ ✓
  - **Die BITMAP: 0x653C0, 352x48, 4bpp ✓✓✓**
- **DIE NAECHSTE SESSION = DAS CHARSET → DER SCRIPT → DE!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.103 + R.104 angehaengt. DER TEXT IST IM RENDER!!!');
