// r71doc.js — R.71: Der finale Session-Schluss
const fs = require('fs');
const txt = `

## R.71 DER FINALE SCHLUSS (die Tokens erschoepft)
- Die Region 0x260000 = in allen Ebenen Rauschen (die Zeilenstruktur = unbekannt)
- Der Text = in EINER der 5 Diff-Regionen; der Ebenen-Render (sslayers.js)
  = das richtige Werkzeug, die richtige Region/Zeilenbreite = noch zu finden
- **DIE SESSION-BILANZ:** das YSS-Format komplett, das Register-Layout fixiert,
  die Box-Staging-Region 0xDD100 entdeckt (die Box im WRAM gerendert!),
  die Diff-Methodik etabliert, die 5 Text-Kandidaten-Regionen eingekreist
- **DIE NAECHSTE SESSION: der Ebenen-Render ueber alle Regionen mit den
  verschiedenen Zeilenbreiten (0x80/0x100/0x140/0x1C0) → der Text → das
  Charset via "*: Though...." → der Script → DE!`

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.71 angehaengt.');
