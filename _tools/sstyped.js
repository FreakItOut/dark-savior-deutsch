// sstyped.js — Der getippte 57-Zeichen-Prefix per Pattern in _003 finden!
const fs = require('fs');
function load(p) {
  const ss = fs.readFileSync(p);
  const u32 = o => ss.readUInt32LE(o);
  const blocks = [];
  let off = 20;
  while (off + 12 <= ss.length) {
    const tag = ss.slice(off, off + 4).toString('latin1');
    const ver = u32(off + 4), size = u32(off + 8);
    if (size === 0 || size > 0x900000 || off + 12 + size > ss.length) break;
    blocks.push({ tag, data: off + 12, size });
    off += 12 + size;
  }
  const O = blocks.find(b => b.tag === 'OTHR');
  const C = blocks.find(b => b.tag.startsWith('CS2'));
  return { ss, WH: O.data + 0x10000, WL: O.data + 0x110000, CS2: C.data, CS2LEN: C.size };
}
const A = load('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_003.yss');

// Der getippte Prefix: L1(11) + L2(20) + L3(26 von 31) = 57
const L1 = 'Though.....';            // 11
const L2 = 'the rumor has it....';    // 20
const L3 = 'that one of the team members is'; // 31
const typed = (L1 + L2 + L3).slice(0, 57);
console.log('Der Prefix (' + typed.length + '): "' + typed + '"');

function scan(name, base, len) {
  const n = typed.length;
  const hits = [];
  for (let s = 0; s + n <= len; s++) {
    let ok = true;
    for (let i = 0; i < n && ok; i++) {
      for (let j = i + 1; j < n; j++) {
        if ((typed[i] === typed[j]) !== (A.ss[base + s + i] === A.ss[base + s + j])) { ok = false; break; }
      }
    }
    if (ok) hits.push(s);
  }
  console.log(name + ': ' + hits.length + ' Treffer' + (hits.length ? ': ' + hits.slice(0, 5).map(h => '0x' + h.toString(16)).join(' ') : ''));
  return hits;
}
scan('WRAM-H', A.WH, 0x100000);
scan('WRAM-L', A.WL, 0x100000);
scan('CS2 (CD-Puffer)', A.CS2, A.CS2LEN);
