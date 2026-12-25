// Vérifie que tout ce que montre l'appli a son texte anglais : oiseaux, arbres, fruits, jours fériés, vacances, textes Android.
// Usage : node tools/check_english.js   (lancé aussi à chaque construction sur GitHub ; code de sortie 1 s'il manque un texte)
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const s = fs.readFileSync(path.join(root, 'agenda.html'), 'utf8');
const cut = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('introuvable : ' + a); return s.slice(i, j); };
const base = cut('const BIRDS', '/* ================= state').replace(/^(const|let) /gm, 'var ');
const english = cut('const BIRDS_EN', 'const PAGE_EN');
const load = en => new Function('hash', 'CHEERS', 'CHEERS_NIGHT', base + (en ? ';{' + english + '}' : '') + ';return { BIRDS, TREES, FRUIT_ART, FRUIT_EN }')(() => 0, [], []);
const fr = load(false), en = load(true), missing = [];
for (const list of ['BIRDS', 'TREES']) fr[list].forEach((x, i) => { if (x.fact === en[list][i].fact) missing.push(list + ' : ' + x.id); });
const notes = new Set();
for (const t of fr.TREES) for (const q of ['spring', 'summer', 'autumn', 'winter']) { const n = fr.FRUIT_ART.note(t, q); if (n) notes.add(n); }
for (const n of notes) if (!en.FRUIT_EN[n]) missing.push('fruit : ' + n);

// jours fériés : ceux qui portent déjà un nom anglais ou local n'ont pas besoin de traduction
const SAME = ['Ferragosto', 'Boxing Day', 'Martin Luther King Jr. Day', "Presidents' Day", 'Memorial Day', 'Juneteenth', 'Labor Day', 'Columbus Day', 'Veterans Day', 'Thanksgiving'];
const { H, V } = new Function(cut('const HOLIDAYS_EN', '\n// ') + ';return { H: HOLIDAYS_EN, V: SCHOOL_EN }')();
const names = [...cut('function holidaysFor', '\n}').matchAll(/add\([^;]*?,\s*(?:'([^']+)'|"([^"]+)")\)/g)].map(m => m[1] || m[2]);
for (const n of new Set(names)) if (!H[n] && !SAME.includes(n)) missing.push('jour férié : ' + n);

const strings = d => [...fs.readFileSync(path.join(root, 'android/res', d, 'strings.xml'), 'utf8').matchAll(/<string name="(\w+)"/g)].map(m => m[1]);
const A = strings('values'), B = strings('values-fr');
for (const n of [...A, ...B]) if (!A.includes(n) || !B.includes(n)) missing.push('texte Android : ' + n);

console.log(`${fr.BIRDS.length} oiseaux, ${fr.TREES.length} arbres, ${notes.size} notes de fruits, ${new Set(names).size} jours fériés, ${Object.keys(V).length} vacances, ${A.length} textes Android`);
if (missing.length) { console.error('Sans texte anglais :\n  ' + missing.join('\n  ')); process.exit(1); }
console.log('Tout a son texte anglais.');
