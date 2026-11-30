// r715a.js — Buchtexte neu umbrechen (max 12 Zeichen/Zeile) + Ausruestungsnamen ergaenzen
const fs = require('fs');
const path = '_work/buch_de_items.json';
const j = JSON.parse(fs.readFileSync(path, 'utf8'));
const tr = j.translations;
const SOFT = '\u240F';
const HARD = '\u2400';

function wrap(text, width) {
  const words = text.split(/[\s\u2400\u240F]+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) { cur = w; continue; }
    if ((cur + ' ' + w).length <= width) cur += ' ' + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines.join(HARD);
}

// Beschreibungen 119..141 neu umbrechen
for (let i = 119; i <= 141; i++) {
  const k = String(i);
  if (!tr[k]) continue;
  tr[k] = wrap(tr[k], 12);
}

// Ausruestung 65..78
const equip = {
  65: 'Krieger-' + SOFT + 'armband',
  66: 'Schwert-' + SOFT + 'kraft',
  67: 'Lance-' + SOFT + 'Armband',
  68: 'Rajeen-' + SOFT + 'Schwert',
  69: 'Lavian-' + SOFT + 'Schwert',
  70: 'Brunos' + SOFT + 'Armband',
  71: 'Orions' + SOFT + 'Armband',
  72: 'Tanaka-' + SOFT + 'Setter',
  73: 'Kopfgeld-' + SOFT + 'schwert',
  74: 'Unheil-' + SOFT + 'schwert',
  75: "Max'" + SOFT + 'Schwert',
  76: 'Alibabas' + SOFT + 'Schwert',
  77: 'ist' + SOFT + 'ausgeruestet',
  78: 'Nichts'
};
for (const [k, v] of Object.entries(equip)) tr[k] = v;

j.translations = tr;
fs.writeFileSync(path, JSON.stringify(j, null, 1), 'utf8');
console.log('JSON aktualisiert.');
// Zeilenlaengen pruefen
for (let i = 119; i <= 141; i++) {
  const t = tr[String(i)];
  if (!t) continue;
  const lines = t.split(HARD);
  const max = Math.max(...lines.map((l) => l.length));
  console.log('#' + i + ' max ' + max + '  ' + JSON.stringify(t.replace(/\u2400/g, '|')));
}
