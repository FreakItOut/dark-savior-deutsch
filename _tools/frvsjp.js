// frvsjp.js — klassifiziert FR-Dateien: FR~=JP (JP-Kopie) vs FR-eigen vs 3-distinct
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const fr = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const jp = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin')));

const targets = ['056','069','356','381','050','011','412','398','400','102','052','428','165','174','063','078','361','030','425','423','107','507','508','164','081','345','004','024','437','067','352','509','391','517','514','089','101','279','027','496','515','058','125','281','152','155','403','175','210','211','009','495','505','307','241','240','008','022' ,'497' ,'498' ,'499' ,'500' ,'501' ,'503' ,'504' ,'512'];

console.log('name    len(EU/FR/JP)              EU=FR  FR=JP  EU=JP   class');
for (const n of targets) {
  let A, B, C, ok = true;
  try { A = eu.readFile('D_SAVIOR/PROGRAM.' + n); B = fr.readFile('D_SAVIOR/PROGRAM.' + n); C = jp.readFile('D_SAVIOR/PROGRAM.' + n); }
  catch (e) { console.log(n + ' MISS'); continue; }
  const n3 = Math.min(A.length, B.length, C.length);
  const eq = (X, Y) => { let d = 0; for (let i = 0; i < X.length; i++) if (X[i] !== Y[i]) d++; return d; };
  const dFE = B.length === A.length ? eq(A, B) : 1e9;
  const dFJ = B.length === C.length ? eq(B, C) : 1e9;
  const dEJ = A.length === C.length ? eq(A, C) : 1e9;
  const cls = dFJ === 0 ? 'JP-COPY' : (dFE === 0 ? 'IDENT' : (dEJ === 0 ? 'JP==EU' : 'FR-OWN'));
  console.log(n.padEnd(4) + String(A.length).padStart(8) + String(B.length).padStart(8) + String(C.length).padStart(8) + '  ' +
    String(dFE === 1e9 ? 'LENEQ' : dFE).padStart(7) + String(dFJ === 1e9 ? 'LENEQ' : dFJ).padStart(7) + String(dEJ === 1e9 ? 'LENEQ' : dEJ).padStart(7) + '  ' + cls);
}
