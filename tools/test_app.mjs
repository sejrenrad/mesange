// Parcourt toute l'appli dans une langue : vues, réglages, ajout, carnet, herbier, observation, quiz, version navigateur et version Android.
// Échoue s'il y a une erreur, un « undefined », ou du français resté à l'écran en anglais.
// Usage : node tools/test_app.mjs fr-FR | en-GB | en-US | de-DE   (après ./build.sh)
import { open, sleep } from './browser.mjs';
const lang = process.argv[2] || 'en-GB', FR = /^fr/.test(lang), problems = [];
const bridge = `window.__sent={};window.MesangeCal={lang:()=>${JSON.stringify(lang)},hour24:()=>${!/US/.test(lang)},has:()=>true,calendars:()=>JSON.stringify([{id:1,name:'Google',account:'a',color:'#123456',writable:true,visible:true},{id:2,name:'RO',account:'b',color:'#123456',writable:false,visible:true}]),instances:()=>JSON.stringify([{eid:5,begin:Date.now()+36e5,end:Date.now()+72e5,title:'',allDay:false,cal:'2',color:'#123456',desc:'',rrule:'x'}]),setBars(){},setReminders(x){__sent.rem=x},setWidget(x){__sent.wid=x},notifAllowed:()=>false,requestNotif(){},save:()=>'err',open(){},remove(){},saveFile(){},openFile(){}};`;
// mots français, sauf les noms propres : l'appli, les villes des académies, les auteurs des chants
const FRENCH = /[àâçéèêëîïôûùœÀÉÈÊŒ]|\b(?:le|la|les|des|du|une|un|et|est|sur|dans|pour|avec|votre|jour|mois|ajouter|fermer|annuler|oiseaux?|aucune?|lun|jeu|ven|sam|dim|mer|juin|juillet)\b/i;
const PROPER = /Mésange|Benoît Van Hecke|Sonothèque ADVL|Créteil|Clermont|Besançon|Orléans|Nancy|Reims/;

async function walk(native) {
  const where = lang + (native ? ' Android' : ' navigateur');
  const app = await open({ lang, now: '2026-05-20T10:20:00', native, before: native ? bridge : '' }), { run, tap } = app;
  let screens = 0; const seen = new Set();
  const look = async name => {
    await sleep(130); screens++;
    const lines = await run(`(()=>{const out=[];for(const root of [document.querySelector('#app')]){for(const e of root.querySelectorAll('*')){if(e.closest('svg'))continue;for(const a of ['aria-label','placeholder','title'])if(e.getAttribute(a))out.push(e.getAttribute(a));for(const n of e.childNodes)if(n.nodeType===3&&n.nodeValue.trim())out.push(n.nodeValue.trim())}}return out})()`) || [];
    if (lines.length < 5) problems.push(`${where}, ${name} : écran vide`);
    for (const l of lines) if (!seen.has(l) && (/undefined|NaN|\$\{|\[object/.test(l) || (!FR && FRENCH.test(l) && !PROPER.test(l)))) { seen.add(l); problems.push(`${where}, ${name} : « ${l.slice(0, 140)} »`); }
  };
  const close = () => run(`document.querySelector('#sheet').hidden||(document.querySelector('#scrim').click(),document.querySelector('#sheet').hidden||document.querySelector('[data-act=close]').click())`);
  await look('semaine'); for (const v of ['day', 'month', 'year']) { await tap(`.tab[data-v=${v}]`); await look(v); }
  await tap('[data-act=settings]'); await look('réglages');
  for (const c of ['CH', 'UK', 'US', '', 'FR']) { await run(`{const e=document.querySelector('#s-country');e.value='${c}';e.dispatchEvent(new Event('change'))}`); await look('pays ' + c); }
  await run(`document.querySelector('input[name=zone][value=C]').click()`); await close(); await look('année avec vacances');
  await tap('.tab[data-v=month]'); await look('mois avec vacances');
  await tap('.tab[data-act=carnet]'); await look('carnet vide'); await tap('[data-act=herbier]'); await look('herbier vide'); await close();
  await tap('#visitor'); await look('oiseau'); await tap('[data-act=collect]'); await look('oiseau ajouté'); await close();
  await tap('#treeLeaves'); await look('feuille'); await tap('[data-act=collectleaf]'); await look('feuille ajoutée'); await close();
  if (await run(`!!document.querySelector('[data-act=hideex]')`)) { await tap('[data-act=hideex]'); await look('exemples masqués'); }
  await tap('[data-act=new]'); await look('nouvel événement');
  await run(`{const i=document.querySelector('#f-title');i.value='${FR ? 'Dentiste mardi 14h' : 'Dentist Tuesday 2pm'}';i.dispatchEvent(new Event('input',{bubbles:true}))}`); await look('ajout rapide');
  await tap('#scrim'); await look('saisie en cours');
  await run(`document.querySelector('#evForm').requestSubmit()`); await look('enregistré');
  const ev = await run(`JSON.parse(localStorage.getItem('mesange-agenda-v1')).events.map(e=>[e.title,e.date,e.start].join(' ')).join()`);
  if (ev !== (FR ? 'Dentiste' : 'Dentist') + ' 2026-05-26 14:00') problems.push(`${where} : ajout rapide, événement enregistré « ${ev} »`);
  await tap('.tab[data-v=week]'); await look('semaine avec événement'); await tap('.blk:not(.ex)'); await look('modifier'); await tap('#delBtn'); await look('supprimer'); await close();
  await tap('.tab[data-act=carnet]'); await tap('[data-act=obs]'); await look('observation'); await run(`document.querySelector('#o-bird').value='heron';document.querySelector('#obsForm').requestSubmit()`); await look('observation notée');
  await tap('.tab[data-act=carnet]'); await look('carnet'); await close();
  for (const k of ['song', 'look', 'leaf']) {
    await tap('.tab[data-act=carnet]'); if (k === 'leaf') await tap('[data-act=herbier]');
    await tap(`[data-act=quiz][data-k=${k}]`); await look('quiz ' + k);
    for (let i = 0; i < 5; i++) { await run(`document.querySelectorAll('.qopt')[${i % 2}].click()`); await look(`quiz ${k} ${i + 1}`); await tap('#quizNext'); }
    await look(`quiz ${k}, score`); await close();
  }
  if (native) { const s = JSON.parse(await run('JSON.stringify(__sent)')); if (!s.wid || !s.rem) problems.push(where + ' : rien envoyé aux widgets ou aux rappels'); else if (!FR && FRENCH.test([...JSON.parse(s.rem)].map(r => r.title + r.text).join())) problems.push(where + ' : rappel en français ' + s.rem); }
  for (const e of app.errors) problems.push(`${where} : ${e}`);
  await app.close(); return screens;
}
const n = await Promise.all([walk(false), walk(true)]);
console.log(`${lang} : ${n[0]} écrans dans le navigateur, ${n[1]} dans la version Android`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Tout va bien.');
