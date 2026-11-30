// r324a.js — Umlaut-Konvertierung (Woerterbuch + Regeln), Bericht ausgeben
const fs = require('fs');

// ---- Woerterbuch (Latin-1!)
const DIC = 'C:/Program Files/LibreOffice/share/extensions/dict-de/de_DE_frami.dic';
const dict = new Set();
{
  const lines = fs.readFileSync(DIC, 'latin1').split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    let w = lines[i].trim();
    if (!w || w.startsWith('#')) continue;
    const s = w.indexOf('/');
    if (s >= 0) w = w.slice(0, s);
    if (!w) continue;
    dict.add(w.toLowerCase());
  }
}
console.log('Woerterbuch: ' + dict.size);

// ---- ß-Sonderfaelle (haeufige Formen, die das Stem-Woerterbuch nicht kennt)
const SHARP = new Set(('gross große großer großes großen grosser grosses grossen ' +
  'weiss weiße weißer weißes weißen heiss heiße heißer heißes ' +
  'strasse straße straßen ' +
  'draussen draußen aussen außen ausser außer ausserdem außerdem ' +
  'spass spaß ' +
  'fuss fuß füsse füße ' +
  'süss süß ' +
  'schliessen schließen schliesst schließt schliesslich schließlich geschlossen ' +
  'fliessen fließen fliesst fließt ' +
  'geniessen genießen geniesst genießt ' +
  'giessen gießen ' +
  'mass massnahme maßnahme maßnahmen ' +
  'liess ließ verliess verließ ' +
  'ass aß sass saß ' +
  'scheiss scheiß ' +
  'mist mißt').split(/\s+/));

// ---- Konvertierung eines Wortes
function convert(word) {
  const lower = word.toLowerCase();
  let s = word;
  // ae/oe immer
  s = s.replace(/ae/g, 'ä').replace(/Ae/g, 'Ä').replace(/AE/g, 'Ä');
  s = s.replace(/oe/g, 'ö').replace(/Oe/g, 'Ö').replace(/OE/g, 'Ö');
  // ue: nur wenn das vorherige Zeichen NICHT e/a/q ist
  {
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      const n = s[i + 1];
      const prev = i > 0 ? s[i - 1].toLowerCase() : '';
      if ((c === 'u' || c === 'U') && (n === 'e' || n === 'E') && !['e', 'a', 'q'].includes(prev)) {
        out += (c === 'U' ? 'Ü' : 'ü');
        i++;
        continue;
      }
      out += c;
    }
    s = out;
  }
  // ss -> ß (nur wenn sinnvoll)
  if (s.includes('ss') || s.includes('SS')) {
    const cand = s.replace(/ss/g, 'ß').replace(/SS/g, 'ß');
    const lc = s.toLowerCase();
    if (SHARP.has(lc)) s = cand;
    else if (!dict.has(lc) && dict.has(cand.toLowerCase())) s = cand;
  }
  return s;
}

const txt = fs.readFileSync('_work/de.txt', 'latin1');
const lines = txt.split(/\r?\n/);
const wordMap = new Map();
let changed = 0;
const outLines = lines.map((line) => {
  const m = line.match(/^([\d,\/]+)=(.*)$/);
  if (!m) return line;
  const val = m[2].replace(/\\n/g, '\u0001');
  const conv = val.replace(/[A-Za-zÄÖÜäöüß]+/g, (w) => {
    if (!/ae|oe|ue|ss|Ae|Oe|Ue|AE|OE|UE|SS/i.test(w)) return w;
    if (!wordMap.has(w)) wordMap.set(w, convert(w));
    const c = wordMap.get(w);
    if (c !== w) changed++;
    return c;
  });
  return m[1] + '=' + conv.replace(/\u0001/g, '\\n');
});
fs.writeFileSync('_work/de_umlaut.txt', outLines.join('\n'), 'utf8');
console.log('Woerter konvertiert: ' + wordMap.size + ' verschieden, ' + changed + ' Vorkommen');
// Bericht
const list = [...wordMap].sort((a, b) => a[0].localeCompare(b[0]));
fs.writeFileSync('_work/umlaut_map.txt', list.map(([a, b]) => a + ' = ' + b).join('\n'), 'utf8');
console.log('Mapping: _work/umlaut_map.txt');
// Auffaellige Faelle: Wörter mit verbliebenem ae/oe/ue
const left = list.filter(([a, b]) => /ae|oe|ue|Ae|Oe|Ue/i.test(b));
console.log('Verbliebene ae/oe/ue nach Konvertierung: ' + left.length);
for (const [a, b] of left.slice(0, 40)) console.log('  ' + a + ' -> ' + b);
