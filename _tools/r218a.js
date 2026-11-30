// r218a.js — die ausgelieferten Discs pruefen (nicht _work)
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const { makeCodec } = require('./codec.js');
const { toText } = require('./text.js');

for (const [dir, name] of [
  ['Deutsch_Patch', 'Dark Savior (Deutsch) (Track 1).bin'],
  ['Diagtest', 'Dark Savior (Diag) (Track 1).bin'],
]) {
  const F = makeFsm(fs.readFileSync(dir + '/' + name));
  const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
  const term = P4.readUInt16BE(0x256E4);
  const out = [dir + ': Terminator 0x' + term.toString(16)];
  for (const f of ['507', '508', '509', '517']) {
    const B = F.readFile('D_SAVIOR/PROGRAM.' + f);
    const k = makeCodec(P4, B);
    const L = k.entries(B);
    let ok = 0;
    for (const e of L) {
      const r = k.decode(0x2B9000 + e.off, e.len * 8);
      if (!r.err && r.out.length && r.out[r.out.length - 1] === 0x83) ok++;
    }
    out.push(f + ' ' + ok + '/' + L.length);
  }
  console.log(out.join('   '));
}
// Beispieltext aus der fertigen Disc
const F = makeFsm(fs.readFileSync('Deutsch_Patch/Dark Savior (Deutsch) (Track 1).bin'));
const k = makeCodec(F.readFile('D_SAVIOR/PROGRAM.004'), F.readFile('D_SAVIOR/PROGRAM.507'));
const L = k.entries(F.readFile('D_SAVIOR/PROGRAM.507'));
console.log('\n507/124: ' + toText(k.decode(0x2B9000 + L[124].off, L[124].len * 8).out));
