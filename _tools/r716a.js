// r716a.js — Lange Woerter trennen, damit keine Zeile > 12 Zeichen
const fs = require('fs');
const path = '_work/buch_de_items.json';
const j = JSON.parse(fs.readFileSync(path, 'utf8'));
const tr = j.translations;
const HARD = '\u2400';
const FIX = {
  '120': 'Schlüssel' + HARD + 'zur' + HARD + 'Kapitäns-' + HARD + 'kajüte',
  '122': 'Rätselhaftes' + HARD + 'Energie-' + HARD + 'objekt',
  '124': 'JLO-' + HARD + 'Schlüssel',
  '129': 'Geheimnis-' + HARD + 'volle Blume,' + HARD + 'die nur in' + HARD + 'Lavian' + HARD + 'blüht',
  '133': 'Geheimer' + HARD + 'Ring, der' + HARD + 'im Dunkeln' + HARD + 'leuchtet',
  '121': 'Tausch gegen' + HARD + 'andere Ware',
  '119': 'Essen gibt' + HARD + 'KP zurück',
  '123': 'Zum Notaus-' + HARD + 'gang von' + HARD + 'J.J. City',
  '127': 'Weist JLO-' + HARD + 'Mitglieder' + HARD + 'aus',
  '140': 'Zum Senken' + HARD + 'der' + HARD + 'Zugbrücke',
};
for (const [k, v] of Object.entries(FIX)) tr[k] = v;
j.translations = tr;
fs.writeFileSync(path, JSON.stringify(j, null, 1), 'utf8');
for (let i = 119; i <= 141; i++) {
  const t = tr[String(i)];
  if (!t) continue;
  const lines = t.split(HARD);
  const max = Math.max(...lines.map((l) => l.length));
  if (max > 12) console.log('ZU LANG #' + i + ' (' + max + '): ' + JSON.stringify(t));
}
console.log('fertig');
