// sssearch.js — Die Save-State-Suche: das "What was that just now?"-Klassen-Muster
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
console.log('Save-State: ' + ss.length + ' B');

// Das Pattern: "What was that just now?" = 24 Werte
// Klassen: sp(4,8,13,18) a(2,6,11) t(3,9,12,17) h(1,10) s(5,15) w(0)=w(21)? nein!
// W ist gross, w(5) und w(21) sind klein — aber im Custom-Charset könnte
// Gross/klein = verschiedene Codes sein. Die SICHEREN Klassen:
// sp(4,8,13,18), a(2,6,11), t(3,9,12,17) — die 3-multi-Repeats!
const LEN = 24;
const cls = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
// Setze die Klassen: die gleichen Buchstaben = die gleiche Klassen-ID
// W h a t _ w a s _ t h a t _ j u s t _ n o w ?
// 0 1 2 3 4 5 6 7 8 9 ...
// W=clsA, h=clsB, a=clsC, t=clsD, _=clsE, w=clsF, s=clsG, j=clsH, u=clsI, n=clsJ, o=clsK, ?=clsL
const classes = ['A','B','C','D','E','F','C','G','E','D','B','C','D','E','H','I','G','D','E','J','K','F','L'];
// Klassen-Checks: die Positionen pro Klasse
const clsMap = {};
for (let i = 0; i < classes.length; i++) {
  if (!clsMap[classes[i]]) clsMap[classes[i]] = [];
  clsMap[classes[i]].push(i);
}
// Nur die Klassen mit >= 3 Positionen = stark genug für den Filter!
const strong = Object.entries(clsMap).filter(([k, v]) => v.length >= 3);
console.log('Starke Klassen (>=3 pos): ' + strong.map(([k, v]) => k + ':' + v.join(',')).join(' | '));

// Der Scan: das Space-Muster zuerst (die Positionen 4,8,13,18 = die gleichen Werte!)
const hits = [];
for (let i = 0; i + LEN <= ss.length; i++) {
  const sp = ss[i + 4];
  if (sp === 0) continue;
  if (ss[i + 8] !== sp || ss[i + 13] !== sp || ss[i + 18] !== sp) continue;
  // Der a-Check: die Positionen 2, 6, 11
  const a = ss[i + 2];
  if (a === 0 || a === sp) continue;
  if (ss[i + 6] !== a || ss[i + 11] !== a) continue;
  // Der t-Check: die Positionen 3, 9, 12, 17
  const t = ss[i + 3];
  if (t === 0 || t === sp || t === a) continue;
  if (ss[i + 9] !== t || ss[i + 12] !== t || ss[i + 17] !== t) continue;
  // Der h-Check: die Positionen 1, 10
  const h = ss[i + 1];
  if (h === 0 || h === sp || h === a || h === t) continue;
  if (ss[i + 10] !== h) continue;
  // Der s-Check: die Positionen 5, 15
  const s = ss[i + 5];
  if (s === 0 || s === sp) continue;
  if (ss[i + 15] !== s) continue;
  hits.push({ i, sp, a, t, h, s });
}
console.log('Treffer: ' + hits.length);
for (const h of hits.slice(0, 20)) {
  console.log('  @' + h.i + ' (0x' + h.i.toString(16) + ') sp=0x' + h.sp.toString(16) + ' a=0x' + h.a.toString(16) + ' t=0x' + h.t.toString(16) + ' h=0x' + h.h.toString(16) + ' s=0x' + h.s.toString(16));
  // Kontext anzeigen
  const ctx = [];
  for (let k = 0; k < LEN; k++) {
    const v = ss[h.i + k];
    ctx.push(v.toString(16).padStart(2, '0'));
  }
  console.log('    bytes: ' + ctx.join(' '));
}
