// slot_preview.js – Vorschau der Text-Slots pro Datei
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const cat = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'text_slots.json'), 'utf8'));

const show = process.argv[2] || 'PROGRAM.011';
const n = parseInt(process.argv[3] || '40', 10);
const entry = cat.find(c => c.file === show);
if (!entry) { console.log('Nicht gefunden'); process.exit(1); }
console.log(`${show}: ${entry.slots.length} Slots`);
entry.slots.slice(0, n).forEach((s, i) => {
  console.log(`  #${i} @${s.off} len=${s.len}`);
  console.log(`     DE: ${JSON.stringify(s.de.slice(0, 100))}`);
  console.log(`     FR: ${JSON.stringify(s.fr.slice(0, 100))}`);
});
