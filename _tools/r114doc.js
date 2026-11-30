// r114doc.js — R.114: Die Korrektur-Base-Korrelation = weiterhin kein 4bpp-Match
const fs = require('fs');
const txt = `

## R.114 DIE KORRELLATION MIT DER KORREKTEN BASIS: KEIN 4bpp-MATCH
- Die 61-Screenshot-Korrelation (die Nadel = das Band y 376-403, 704 px)
  ueber das KORREKTE VDP1-VRAM (V1D+0x34): max r = 0.523 (S6 @0x2d658),
  die Cluster 0x2d65x/0x7bfa8 = weiterhin nur die generischen Texturen.
- **Der Text = NICHT als 4bpp-704-Zeilenfenster im VDP1-VRAM.**
- **Die verbleibenden Varianten (die naechste Session):**
  1. Denselben Scan als 8bpp (stride 704) und 16bpp (stride 1408) mit
     der korrekten Basis wiederholen!
  2. Den Screenshot-Text anders abgreifen: NUR die Kern-Pixel (lum >=
     220) statt 185 — die AA-Halos vergiften evtl. die Profile!
  3. FRISCHES PAAR: State speichern + SOFORT Screenshot -> die Nadel
     passt garantiert zum State-Inhalt.
  4. Die Yaba-2-Quellcode-Pruefung: VidGlVdp1* (die GL-Renderer) —
     WIE die Commands gelesen werden (die Textur-Extraktion 1:1
     uebernehmen!): die Dateien yabause/src/.../vdp1_command.cpp!
- **Der Stand:** die Pipeline = 100 % verstanden, der Command-Walk
  funktioniert, NUR die Text-Textur-Identifikation fehlt noch.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.114 dokumentiert!');
