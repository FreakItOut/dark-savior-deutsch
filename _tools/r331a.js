// r331a.js — de.txt aufraeumen:
// 1) obsoleten mehrzeiligen Block (Zeilen 521-559) entfernen - alle Keys dort
//    werden in Zeilen 560-568 erneut (korrekt, einzeilig) definiert.
// 2) "Guete" -> "Guete mit Umlaut" (war durch die GUE-Ausnahme geschuetzt)
const fs = require('fs');
const P = '_work/de.txt';
const lines = fs.readFileSync(P, 'utf8').split(/\r?\n/);

// --- Blockgrenzen pruefen
const startIdx = 520;              // Zeile 521 (leer)
const endIdx = 558;                // Zeile 559 ("Einverstanden?")
console.log('Startzeile: "' + lines[startIdx] + '"');
console.log('Endzeile:   "' + lines[endIdx] + '"');
console.log('Danach:     "' + lines[endIdx + 1] + '"');
if (lines[startIdx].trim() !== '') throw new Error('Startzeile ist nicht leer');
if (lines[endIdx + 1] !== '507/0036=Nur noch {09}{01} Punkte.\\nIch helfe dir noch einmal.\\n{seite}Wenn du wieder\\nscheiterst, startest du\\nbei {06}{1b} neu.\\nSei wachsam!') {
  throw new Error('Nachfolgezeile ist nicht der erwartete 507/0036-Block');
}
// alle Zeilen im Block: entweder leer oder KEY=... oder Folgezeile
const removed = lines.splice(startIdx, endIdx - startIdx + 1);
console.log('Entfernte Zeilen: ' + removed.length);

// --- Guete -> Guete(umlaut)
let txt = lines.join('\n');
const before = (txt.match(/Guete/g) || []).length;
txt = txt.replace(/Guete/g, 'Güte');
console.log('Guete-Korrekturen: ' + before);
fs.writeFileSync(P, txt, 'utf8');

// --- Kontrolle: keine losen Zeilen mehr, keine ae/oe/ue-Reste ausser erlaubten
const rest = txt.split(/\r?\n/);
const loose = rest.filter((l) => l.trim() && !l.trim().startsWith('#') && !/^[\d,\/]+=/.test(l));
console.log('Lose Zeilen jetzt: ' + loose.length);
const words = new Set((txt.match(/[A-Za-zäöüßÄÖÜ]*(ae|oe|ue)[A-Za-zäöüßÄÖÜ]*/gi) || []));
console.log('Woerter mit ae/oe/ue: ' + words.size);
