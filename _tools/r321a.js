// r321a.js — Umlaut-Konverter mit deutschem Wörterbuch (LibreOffice)
const fs = require('fs');

const DIC = 'C:/Program Files/LibreOffice/share/extensions/dict-de/de_DE_frami.dic';
const words = new Set();
{
  const data = fs.readFileSync(DIC, 'latin1').split(/\r?\n/);
  for (let i = 1; i < data.length; i++) {
    let w = data[i].trim();
    if (!w || w.startsWith('#')) continue;
    const slash = w.indexOf('/');
    if (slash >= 0) w = w.slice(0, slash);
    if (!w) continue;
    words.add(w.toLowerCase());
    // auch ohne Binnenmajuskel
  }
}
console.log('Woerterbuch: ' + words.size + ' Eintraege');

// Kandidaten erzeugen: jede ae/oe/ue/ss-Stelle kann ersetzt werden oder nicht
function variants(word) {
  const positions = [];
  const low = word.toLowerCase();
  for (let i = 0; i + 1 < low.length; i++) {
    const p = low.slice(i, i + 2);
    if (p === 'ae' || p === 'oe' || p === 'ue' || p === 'ss') positions.push({ i, p });
  }
  if (!positions.length) return [word];
  const out = new Set();
  const n = positions.length;
  for (let mask = 0; mask < (1 << n); mask++) {
    let s = word, shift = 0;
    for (let k = 0; k < n; k++) {
      if (!(mask & (1 << k))) continue;
      const pos = positions[k].i + shift;
      const orig = word[pos] + word[pos + 1];
      let rep = null;
      if (positions[k].p === 'ae') rep = (word[pos] === 'A' ? 'Ä' : 'ä');
      else if (positions[k].p === 'oe') rep = (word[pos] === 'O' ? 'Ö' : 'ö');
      else if (positions[k].p === 'ue') rep = (word[pos] === 'U' ? 'Ü' : 'ü');
      else if (positions[k].p === 'ss') rep = 'ß';
      if (!rep) continue;
      s = s.slice(0, pos) + rep + s.slice(pos + 2);
      shift += rep.length - 2;
    }
    out.add(s);
  }
  return [...out];
}
function lookup(w) { return words.has(w.toLowerCase()); }

const test = ['fuer', 'Kopfgeldjaeger', 'dass', 'Schloss', 'muss', 'ueber', 'Gefaengnisinsel', 'zurueck',
  'weisst', 'getoetet', 'weiss', 'Koerper', 'koennen', 'Gefangnis', 'musst', 'Boese', 'besser', 'heisst',
  'Hoer', 'muessen', 'haette', 'Schluessel', 'waere', 'Fuer', 'gefaehrlich', 'Lass', 'boese', 'toeten',
  'Uebrigens', 'Ausserdem', 'koennte', 'Tuer', 'Weisst', 'wissen', 'Fluessigkeit', 'Glueck', 'grosse',
  'hasse', 'Kaefig', 'Statue', 'hoeren', 'kaempfen', 'spaet', 'Abkuerzung', 'Goetter', 'blaue', 'duerfen',
  'fuehrt', 'fuerchte', 'lassen', 'Praesenz', 'spuere', 'bereuen', 'Hoert', 'laesst', 'lasse', 'Bruchstueck',
  'Doppelgaenger', 'fluessigen', 'gehoert', 'groesser', 'Koenig', 'Kraefte', 'lass', 'noetig', 'Schlosses',
  'spaeter', 'vergiss', 'verlassen', 'aetzend', 'benoetigt', 'besass', 'blauen', 'boeser', 'dafuer',
  'Faehigkeiten', 'faellst', 'Fluessigwasserstoff', 'hoer', 'hoerte', 'Jaeger', 'kaempfe', 'Mission',
  'moeglich', 'Mustergaefangener', 'Ruecken', 'Schluesselloch', 'ueberlebt', 'wuetend', 'zerstoert',
  'Aerger', 'Moerder', 'Naechstes', 'Schwaeche', 'selbstsuechtig', 'staerke', 'toete', 'toetete'];
for (const w of test) {
  const vs = variants(w);
  const hits = vs.filter(lookup);
  console.log(w.padEnd(24) + ' -> ' + (hits.length ? hits.join(' | ') : 'KEIN TREFFER (' + vs.slice(0, 4).join(' | ') + '...)'));
}
