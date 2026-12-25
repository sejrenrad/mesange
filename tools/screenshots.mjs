// Captures de l'appli pour le README et le site : <dossier>/{en,fr}/{day,week,month,year,notebook,bird,dark}.webp
// Usage : node tools/screenshots.mjs [dossier, sinon screenshots]   (après ./build.sh)
import fs from 'node:fs'; import path from 'node:path';
import { open, sleep, ROOT } from './browser.mjs';
const OUT = path.resolve(ROOT, process.argv[2] || 'screenshots');

async function shoot(lang) {
  const EN = lang === 'en', dir = path.join(OUT, lang); fs.mkdirSync(dir, { recursive: true });
  const ev = (en, fr, date, start, end, color, more = {}) => ({ id: 'e' + date + start + fr, title: EN ? en : fr, date, endDate: date, start, end, allDay: !start, color, repeat: 'none', notes: '', ...more });
  // événements inventés
  const events = [
    ev('Swimming', 'Piscine', '2026-05-18', '09:30', '10:30', 'mesange', { repeat: 'weekly' }), ev('Yoga', 'Yoga', '2026-05-19', '18:30', '19:30', 'geai', { repeat: 'weekly' }),
    ev('Market', 'Marché', '2026-05-23', '10:00', '11:00', 'pinson', { repeat: 'weekly' }), ev('Birthday', 'Anniversaire', '2026-05-26', null, null, 'chardonneret'), ev('Forest weekend', 'Week-end en forêt', '2026-05-29', null, null, 'pinson', { endDate: '2026-05-31' }),
    ...['2026-05-20', '2026-12-10'].flatMap(d => { const n = i => d.slice(0, 8) + (+d.slice(8) + i); return [ev('Lunch', 'Déjeuner', d, '12:00', '13:15', 'rougegorge'), ev('Walk in the park', 'Balade au parc', d, '17:30', '19:00', 'sittelle'), ev('Dentist', 'Dentiste', n(1), '14:00', '14:45', 'bouvreuil'), ev('Cinema', 'Cinéma', n(d > '2026-06' ? -2 : 2), '20:30', '22:30', 'moineau')]; }),
    ev('Birthday', 'Anniversaire', '2026-12-16', null, null, 'chardonneret'), ev('Forest weekend', 'Week-end en forêt', '2026-12-19', null, null, 'pinson', { endDate: '2026-12-21' }),
  ].map(e => ({ ...e, start: e.start || '09:00', end: e.end || '10:00' }));
  const birds = ['mesange-bleue', 'rouge-gorge', 'charbonniere', 'pinson', 'moineau', 'merle', 'troglodyte', 'chardonneret', 'bouvreuil', 'sittelle', 'verdier', 'geai', 'pic-epeiche', 'martin-pecheur', 'huppe', 'loriot', 'pie-bavarde', 'etourneau', 'hirondelle', 'longue-queue', 'roitelet', 'pic-vert', 'buse', 'coucou'];
  const seed = mode => `localStorage.setItem('mesange-agenda-v1',${JSON.stringify(JSON.stringify({ events, prefs: { country: EN ? 'UK' : 'FR', zone: 'C', mode, hideExamples: true, carnet: Object.fromEntries(birds.map((b, i) => [b, `2026-11-${10 + i % 20}`])) } }))});`;
  const app = await open({ lang: EN ? 'en-GB' : 'fr-FR', now: '2026-05-20T10:20:00', dpr: 1.5 }), { tap, goto, cmd } = app;
  const save = async name => { await sleep(700); const { data } = await cmd('Page.captureScreenshot', { format: 'webp', quality: 86 }); fs.writeFileSync(path.join(dir, name + '.webp'), Buffer.from(data, 'base64')); };
  await goto('2026-05-20T10:20:00', seed('light')); await app.run(`document.querySelector('#toast').hidden=true`);
  for (const v of ['week', 'day', 'month', 'year']) { await tap(`.tab[data-v=${v}]`); await save(v); }
  await tap('.tab[data-v=week]'); await tap('.tab[data-act=carnet]'); await save('notebook');
  await goto('2026-12-10T10:20:00', seed('light')); await tap('.tab[data-act=carnet]'); await tap('[data-act=birdcard][data-b=martin-pecheur]'); await save('bird');
  await goto('2026-12-10T10:20:00', seed('dark')); await tap('.tab[data-v=month]'); await save('dark');
  await app.close();
  if (app.errors.length) throw new Error(lang + ' : ' + app.errors.join('\n'));
  return fs.readdirSync(dir).length;
}
const n = await Promise.all(['en', 'fr'].map(shoot));
console.log(`${n[0]} captures en anglais, ${n[1]} en français, dans ${path.relative(ROOT, OUT)}/`);
process.exit(0);
