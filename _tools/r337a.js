// r337a.js — ascii-Sicherung neu erzeugen (Umlaute zurueck auf ae/oe/ue/ss)
const fs = require('fs');
let txt = fs.readFileSync('_work/de.txt', 'utf8');
txt = txt.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue');
fs.writeFileSync('_work/de_ascii.txt', txt, 'utf8');
console.log('de_ascii.txt: ' + txt.length + ' Zeichen, Umlaute: ' + (txt.match(/[äöüßÄÖÜ]/g) || []).length);
