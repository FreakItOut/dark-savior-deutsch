// text.js — Bearbeitungstext <-> Symbolbytes
// Darstellung: normale Zeichen + {xx} fuer Steuer-/Sonderbytes
const escapeSym = c => {
  if (c === 0x00) return '\n';
  if (c >= 0x41 && c <= 0x5A) return String.fromCharCode(c);
  if (c >= 0x61 && c <= 0x7A) return String.fromCharCode(c);
  if (c === 0x20) return ' ';
  if (c === 0x38) return '.';
  if (c === 0x36) return ',';
  if (c === 0x31) return "'";
  if (c === 0x2B) return '!';
  if (c === 0x3F) return '?';
  if (c === 0x2d) return '-';
  if (c === 0x3a) return ':';
  if (c === 0x3b) return ';';
  // Umlaute (Glyphen in PROGRAM.004 gepatcht)
  if (c === 0x5b) return 'ä';
  if (c === 0x5c) return 'ö';
  if (c === 0x5d) return 'ü';
  if (c === 0x5e) return 'ß';
  if (c === 0x5f) return 'Ä';
  if (c === 0x60) return 'Ö';
  if (c === 0x7b) return 'Ü';
  return '{' + c.toString(16).padStart(2, '0') + '}';
};
// 0x02 0x07 = Seitenwechsel
function toText(syms) {
  let s = '';
  for (let i = 0; i < syms.length; i++) {
    const c = syms[i];
    if (c === 0x83) { s += '{83}'; continue; }
    if (c === 0x02 && syms[i + 1] === 0x07) { s += '{seite}'; i++; continue; }
    if (c === 0x06) { s += '{06}{' + (syms[i + 1] === undefined ? '??' : syms[i + 1].toString(16).padStart(2, '0')) + '}'; i++; continue; }
    s += escapeSym(c);
  }
  return s;
}
const REV = { '.': 0x38, ',': 0x36, "'": 0x31, '!': 0x2B, '?': 0x3F, '-': 0x2D, ':': 0x3A, ';': 0x3B,
  'ä': 0x5B, 'ö': 0x5C, 'ü': 0x5D, 'ß': 0x5E, 'Ä': 0x5F, 'Ö': 0x60, 'Ü': 0x7B };
function fromText(s) {
  const out = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '\r') continue;
    if (ch === '\n') { out.push(0x00); continue; }
    if (ch === '{') {
      const end = s.indexOf('}', i);
      if (end < 0) throw new Error('Token ohne Ende: ' + s.slice(i, i + 12));
      const tok = s.slice(i + 1, end);
      i = end;
      if (tok === 'seite') { out.push(0x02, 0x07); continue; }
      if (tok === 'ende') { out.push(0x83); continue; }
      if (/^[0-9a-f]{2}$/i.test(tok)) { out.push(parseInt(tok, 16)); continue; }
      if (/^[0-9a-f]{4}$/i.test(tok)) { out.push(parseInt(tok.slice(0, 2), 16), parseInt(tok.slice(2), 16)); continue; }
      throw new Error('Unbekanntes Token {' + tok + '}');
    }
    if (REV[ch] !== undefined) { out.push(REV[ch]); continue; }
    const c = ch.charCodeAt(0);
    if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 32) { out.push(c); continue; }
    if (c >= 48 && c <= 57) throw new Error('Ziffer im Text nicht erlaubt: ' + ch);
    throw new Error('Zeichen nicht abbildbar: "' + ch + '" (0x' + c.toString(16) + ')');
  }
  return out;
}
module.exports = { toText, fromText };
