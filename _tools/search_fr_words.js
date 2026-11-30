// search_fr_words.js – Findet FR-Hinweiswörter in fr_track1.bin (incl. 0x01-Akzentflucht und Umlauts ersatze).
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const fr = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'), null);
const eu = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const words = ['Test audio', 'audio', 'Bouton', 'Chargement', 'Voulez', 'ecouter', 'commencer', 'quitter le jeu', 'retour au titre'];
function hits(d, s) {
  const pat = Buffer.from(s, 'latin1');
  let pos = 0, h = [];
  while (true) { const i = d.indexOf(pat, pos); if (i < 0) break; h.push(i); pos = i + 1; }
  return h;
}
for (const w of words) {
  const frh = hits(fr, w), euh = hits(eu, w);
  console.log(`FR "${w}"`.padEnd(22), 'Treffer:', frh.length, frh.length ? frh.slice(0, 8).join(', ') : 'keine');
}
