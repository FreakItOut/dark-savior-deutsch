// r326a.js — finale Umlaut-Konvertierung mit Korrekturen und Ausnahmen
const fs = require('fs');

const DIC = 'C:/Program Files/LibreOffice/share/extensions/dict-de/de_DE_frami.dic';
const dict = new Set();
{
  const lines = fs.readFileSync(DIC, 'latin1').split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    let w = lines[i].trim();
    if (!w || w.startsWith('#')) continue;
    const s = w.indexOf('/');
    if (s >= 0) w = w.slice(0, s);
    if (w) dict.add(w.toLowerCase());
  }
}

// ß-Woerter (Originalschreibweise mit ss), die das Stem-Woerterbuch nicht aufloest
const SHARP = new Set(('gross grosse grosser grosses grossen grossem grossartig grossartiger grossartige ' +
  'grossspurig grossspurigen grossvater grosszuegigkeit groesser groesseres ' +
  'weiss weisst heiss heisst heissen heisser heisse ' +
  'strasse strassen einbahnstrasse ' +
  'draussen aussen ausser ausserdem ausserhalb aussergewoehnlich ' +
  'spass ' +
  'fuss fuesse ' +
  'suess suessen ' +
  'schliessen schliesst schliesslich ' +
  'fliessen fliesst ' +
  'geniessen geniesst geniesse ' +
  'giessen giesst giesse ' +
  'massnahme massnahmen ' +
  'liess liessest verliess hinterliess ' +
  'ass sass vergass frass besass ' +
  'scheusslich scheussliches ' +
  'gruess gruessen ' +
  'stromstoss ' +
  'verbuesst ' +
  'anmassend ' +
  'bewusst? ' +
  'mißt').split(/\s+/));

// Woerter, die NICHT umgewandelt werden (echtes u+e / a+e / o+e)
const KEEP = new Set(['rafael', 'statue', 'statuen', 'ritterstatuen', 'zuerst', 'zuende', 'intellektuelle']);

// Korrekturen im Quelltext (Tippfehler der Uebersetzung)
const FIX = new Map([
  ['Mustergaefangener', 'Mustergefangener'],
  ['Mustergaefangene', 'Mustergefangene'],
  ['ingefaehrlich', 'gefaehrlich'],
  ['ngefaehrlich', 'gefaehrlich'],
  ['gehirngewaescht', 'gehirngewaschen'],
]);

function convert(word) {
  if (FIX.has(word)) word = FIX.get(word);
  const lower = word.toLowerCase();
  if (KEEP.has(lower) || /^gue+$/i.test(word)) return word;
  let s = word;
  // ß zuerst (auf der Originalschreibweise)
  if (/ss/i.test(s)) {
    const cand = s.replace(/ss/g, 'ß').replace(/SS/g, 'ß');
    if (SHARP.has(lower) || (!dict.has(lower) && dict.has(cand.toLowerCase()))) s = cand;
  }
  // ae/oe
  s = s.replace(/ae/g, 'ä').replace(/Ae/g, 'Ä').replace(/AE/g, 'Ä');
  s = s.replace(/oe/g, 'ö').replace(/Oe/g, 'Ö').replace(/OE/g, 'Ö');
  // ue (nicht nach e/a/q)
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], n = s[i + 1];
    const prev = i > 0 ? s[i - 1].toLowerCase() : '';
    if ((c === 'u' || c === 'U') && (n === 'e' || n === 'E') && !['e', 'a', 'q'].includes(prev)) {
      out += (c === 'U' ? 'Ü' : 'ü'); i++; continue;
    }
    out += c;
  }
  return out;
}

const txt = fs.readFileSync('_work/de.txt', 'utf8');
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
fs.writeFileSync('_work/umlaut_map.txt', [...wordMap].sort((a, b) => a[0].localeCompare(b[0])).map(([a, b]) => a + ' = ' + b).join('\n'), 'utf8');
console.log('Woerter: ' + wordMap.size + ', Vorkommen geaendert: ' + changed);

// Validierung
const suspicious = [], unknown = [];
for (const [a, b] of wordMap) {
  if (a === b) continue;
  const la = a.toLowerCase(), lb = b.toLowerCase();
  if (dict.has(lb)) continue;
  if (dict.has(la)) suspicious.push([a, b]); else unknown.push([a, b]);
}
console.log('verdaechtig: ' + suspicious.length + '   unbekannt: ' + unknown.length);
for (const [a, b] of suspicious) console.log('  VERDAECHTIG ' + a + ' -> ' + b);
fs.writeFileSync('_work/unknown.txt', unknown.map(([a, b]) => a + ' -> ' + b).join('\n'), 'utf8');
