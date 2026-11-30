// master_text3.js – Endfilter: Slots, die Spielespezifische Stoppwörter enthalten → echte Texte.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const dir = path.join(ROOT, '_work', 'alltext');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

// deutsche + englische + französische artikel, pronomens und gängijje verben/imperative und UI-Wörter
const STOP = [
  'thé','the','and','your','you','are','for','with','this','that','from','will','not','but','have','has','was','were','can','get','its','into','don','dont','what','when','where','who','how','why','all','now','out','up','down','left','right','time','stage','game','menu','press','button','start','select','sound','music','played','play','load','loading','save','remain','remaining','remain','thanks','thank','thank you','ready','yes','no','continue','exit','quit','score','high','result','result',
  'button','master','mission','level','door','front','back','engine','open','close','hold','release','attack','defense','power','speed','hp','cp','control','game over','options','tension','fear','battle','water','story','battle','water','story','engine','de','du','der','und','die','das','ist','ein','eine','sind','haben','hatte','zum','für','mit','aus','auf','ab','nicht','oder','aber','auch','wenn','dann','bitte','danke','wäre','könnte','sollte','muss','man','wir','ihr','sie','er','es','im','in','den','dem','von','nach','über','unter','vor','zwischen','jetzt','noch','schon','nur','alles','gut','schlecht','nein','ja','weiter','beenden','verlassen','speichern','laden','punktzahl','ergebnis','auswahl','wählen',
  'et','est','les','des','une','uns','pour','avec','dans','sur','sous','mais','comme','tout','tous','choisir','choix','continuer','quitter','revenir','bouton','jeu','joueur','niveau','mission','temps','score','votre','vous','nous','prononciation'
];

const STOPSET = new Set(STOP.map(s => s.toLowerCase()));
function hasStopWord(s) {
  const words = s.toLowerCase().split(/[^a-zà-ÿ0-9']+|(?<=[a-zà-ÿ])(?=[A-Z])/);
  for (const w of words) {
    const t = w.toLowerCase().replace(/^'|'$/g, '');
    if (STOPSET.has(t)) return true;
  }
  return false;
}

const rows = [];
for (const f of files) {
  const arr = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const name = f.replace(/\.json$/, '');
  for (const e of arr) {
    if (hasStopWord(e.txt) || (e.fr && hasStopWord(e.fr))) {
      rows.push({ file: name, off: e.off, len: e.len, en: e.txt, fr: e.fr, frKnown: !!e.fr });
    }
  }
}
fs.writeFileSync(path.join(ROOT, '_work', 'master_text.json'), JSON.stringify(rows, null, 2));
const md = [];
let last = '';
for (const r of rows) {
  if (r.file !== last) { md.push('\n## ' + r.file); last = r.file; }
  md.push(`@${r.off} (len ${r.len})  EN ${r.en.replace(/[\x00-\x1f]/g, m => '\\x' + m.charCodeAt(0).toString(16).padStart(2, '0'))}`);
  md.push(`                 ${r.frKnown ? 'FR ' + r.fr.replace(/[\x00-\x1f]/g, m => '\\x' + m.charCodeAt(0).toString(16).padStart(2, '0')) : '   (FR unverändert)'}`);
}
fs.writeFileSync(path.join(ROOT, '_work', 'master_text.md'), md.join('\n') + '\n');
console.log('Stoppwort-Treffer:', rows.length, '| Dateien:', new Set(rows.map(r => r.file)).size);
