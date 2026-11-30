// r197a.js — Round-Trip Test: Symbole -> Text -> Symbole (alle 2816)
const { loadDisc, makeCodec } = require('./codec.js');
const { toText, fromText } = require('./text.js');
const D = loadDisc();
const FILES = ['507', '508', '509', '517'];
let n = 0, ok = 0, bad = [];
for (const f of FILES) {
  const B = D.file(f);
  const k = makeCodec(D.program, B);
  for (const e of k.entries(B)) {
    n++;
    const syms = k.decode(0x2B9000 + e.off, e.len * 8).out;
    let txt;
    try { txt = toText(syms); } catch (err) { bad.push(f + '#' + e.idx + ' toText: ' + err.message); continue; }
    let back;
    try { back = fromText(txt); } catch (err) { bad.push(f + '#' + e.idx + ' fromText: ' + err.message + '  TEXT=' + txt.slice(0, 60)); continue; }
    if (back.length === syms.length && back.every((v, i) => v === syms[i])) ok++;
    else bad.push(f + '#' + e.idx + ' Abweichung ' + back.length + ' vs ' + syms.length);
  }
}
console.log('Round-Trip Text: ' + ok + '/' + n + ' identisch');
for (const b of bad.slice(0, 10)) console.log('   ' + b);
