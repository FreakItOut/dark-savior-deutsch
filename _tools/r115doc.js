// r115doc.js — R.115: 8bpp/16bpp-Korrelation (die korrekte Basis) = auch kein Match
const fs = require('fs');
const txt = `

## R.115 DER ABSCHLUSS DER BLIND-SCANS
- Die 8bpp (die Ink 1-5) und die 16bpp (die hellen 0x7FFF-Region) Scans
  mit der korrekten Basis ueber alle 61 Screenshots: max r = 0.528
  (S12 @0x53258 16bpp). Kein entscheidender Match in EINEM Format.
- **Die Konsequenz:** der Text ist kein einfach ausgerichtetes
  lineares Bitmap im VDP1-VRAM (Oder: die Nadel des fremden Screens
  passt trotz 61 Versuchen nicht — die frisches-Paar-Methode bleibt
  der Gold-Standard).
- **Die definitive naechste Session:**
  1. FRISCHES PAAR: den State _002 laden, SOFORT einen Screenshot
     machen, dann den State neu speichern -> die 100-%-Nadel.
  2. ODER: yabause/src/.../vdp1_command.cpp (der GL-Renderer) lesen:
     die Texturextraktion 1:1 als Skript uebernehmen (die Endcodes,
     die LUTs, die CM-Modi!) — dann JEDES Command rendern und die
     Dialog-Glyphen direkt sichtbar machen.
- **Der Weg ist unumstoßlich dokumentiert (R.105-R.115).**
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.115 dokumentiert!');
