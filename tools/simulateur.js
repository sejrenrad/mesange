// Génère oiseaux/simulateur.html : la branche de l'en-tête, avec n'importe quel oiseau, n'importe quel arbre et n'importe quelle saison.
// Il reprend le CSS, la branche, les oiseaux, les arbres et les tirages d'agenda.html : il reste donc à jour.
// Usage : node tools/simulateur.js   puis   xdg-open oiseaux/simulateur.html
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'agenda.html'), 'utf8');

const css = src.match(/<style>([\s\S]*?)<\/style>/)[1];
const fonts = (src.match(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/) || [''])[0];
const cut = (from, to) => { const i = src.indexOf(from), j = src.indexOf(to, i); if (i < 0 || j < 0) throw new Error('introuvable : ' + from); return src.slice(i, j); };
const perch = src.match(/<div class="perch">[\s\S]*?<button class="visitor"[^>]*><\/button>\s*<\/div>/)[0];
const topRow = cut('<div class="top-row">', '<div class="perch">');
const helpers = [cut('const pad = ', '\n'), cut('const key = ', '\n'), cut('const hash = ', '\n')].join('\n');
const addDays = (src.match(/^(?:const addDays = |function addDays\().*$/m) || [])[0];
if (!addDays) throw new Error('introuvable : addDays');
const birds = cut('const BIRDS', '/* ================= state');
const palettes = cut('const PALETTES', 'const root = ');
const season = cut('function seasonOf(', 'function paintSeason');
const treeAt = cut('function treeAt(', 'const treeNow');
// la branche feuillue, telle quelle : on lui fournit l'arbre, la saison et l'élément à remplir
const branch = cut('const hexMix', 'function openLeaf(');

const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Simulateur de branche · Agenda Mésange</title>${fonts}
<style>${css}
/* ---- mise en page du simulateur ---- */
html,body{height:auto;overflow:auto}
body{padding:24px 16px 80px;max-width:1180px;margin:0 auto}
h1{font-family:var(--f-display);font-weight:400;font-size:30px;margin:0 0 4px}
h2{font-family:var(--f-display);font-weight:400;font-size:21px;margin:0 0 4px}
.lead{color:var(--ink-2);margin:0 0 22px;max-width:72ch}
.hint{color:var(--ink-2);font-size:14px;margin:0 0 12px}
section.demo{background:var(--surface);border-radius:18px;padding:16px;margin-bottom:18px}
.hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,330px);gap:18px;align-items:start}
@media (max-width:900px){.hero{grid-template-columns:minmax(0,1fr)}}
.phone{background:var(--bg);border:1px solid var(--line);border-radius:22px;overflow:hidden;box-shadow:0 10px 30px var(--shadow)}
.phone .top{padding-bottom:6px}
.zoomwrap{overflow:hidden;max-width:100%}
.zoomwrap .phone{width:390px;max-width:none;transform-origin:0 0}
.info{margin:12px 2px 0;font-size:14px;color:var(--ink-2)}
.info b{color:var(--ink)}
.ctrls{display:flex;flex-direction:column;gap:12px}
.row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.row > label{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--ink-2);width:100%}
.chip{font-weight:800;font-size:13px;padding:7px 11px;border-radius:999px;background:var(--surface-2);color:var(--ink-2)}
.chip[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}
.ctrls select,.ctrls input[type=date]{font:inherit;font-size:14px;padding:7px 10px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);min-width:0;flex:1}
.ctrls input[type=range]{flex:1;min-width:120px;accent-color:var(--accent)}
.hourlbl{font-weight:800;font-variant-numeric:tabular-nums;min-width:46px}
/* petites branches */
.mini{border-radius:14px;background:var(--bg);border:1px solid var(--line);overflow:hidden;cursor:pointer;text-align:left;display:block;width:100%}
.mini:hover{border-color:var(--accent)}
.mini .stage{width:400px;padding-top:6px}
.mini .stage .perch{margin:0}
.mini .cap{display:flex;justify-content:space-between;gap:8px;padding:2px 10px 8px;font-size:13px}
.mini .cap b{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mini .cap span{color:var(--ink-3);white-space:nowrap}
.mini.cur{outline:2px solid var(--accent);outline-offset:-1px}
.grid4{display:grid;grid-template-columns:repeat(auto-fill,minmax(400px,1fr));gap:10px}
.gridall{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:10px}
@media (max-width:460px){.grid4,.gridall{grid-template-columns:minmax(0,1fr)}}
.trees{display:grid;grid-template-columns:150px repeat(4,minmax(0,1fr));gap:8px;align-items:center}
.trees .th{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--ink-2)}
.trees .tn{font-weight:800;font-size:14px;line-height:1.25}
.trees .tn small{display:block;font-weight:500;font-style:italic;color:var(--ink-3)}
.trees .mini .cap{padding:0 8px 4px;font-size:12px}
@media (max-width:760px){.trees{grid-template-columns:repeat(2,minmax(0,1fr))}.trees .th{display:none}.trees .tn{grid-column:1/-1;margin-top:8px}}
.days{display:flex;flex-direction:column;gap:8px}
.day{display:grid;grid-template-columns:150px minmax(0,1fr) 340px;gap:12px;align-items:center;padding:6px 10px;border-radius:14px;background:var(--bg);border:1px solid var(--line);cursor:pointer;text-align:left;width:100%}
.day:hover{border-color:var(--accent)}
.day .d b{display:block;font-weight:800}
.day .d small,.day .who small{color:var(--ink-3)}
.day .who{font-size:14px;line-height:1.35}
.day .stage{width:400px;zoom:.85}
.day .stage .perch{margin:0}
@media (max-width:700px){.day{grid-template-columns:1fr}}
.rtag{font-size:11px;font-weight:800;padding:1px 7px;border-radius:999px;background:var(--surface-2);color:var(--ink-2);margin-left:4px}
.rtag.r3{background:var(--school-soft);color:var(--school-ink)}
.rtag.r4{background:var(--holiday-soft);color:var(--holiday)}
</style></head><body>
<h1>Simulateur de branche</h1>
<p class="lead">La branche de l'en-tête, comme dans l'appli : choisissez une date et une heure pour voir le vrai tirage (oiseau et arbre du jour), ou forcez une saison, un arbre ou un oiseau. Touchez un oiseau pour l'entendre chanter.</p>

<section class="demo">
  <div class="hero">
    <div>
      <div class="zoomwrap" id="zoomwrap"><div class="phone" id="phone"><header class="top">${topRow}${perch}</header></div></div>
      <p class="info" id="info"></p>
    </div>
    <div class="ctrls">
      <div class="row"><label for="date">Date</label>
        <button class="chip" id="dPrev" aria-label="Jour précédent">◀</button><input type="date" id="date"><button class="chip" id="dNext" aria-label="Jour suivant">▶</button><button class="chip" id="dToday">Aujourd'hui</button></div>
      <div class="row"><label for="hour">Heure (le visiteur de nuit arrive à 21 h)</label><input type="range" id="hour" min="0" max="23.75" step="0.25"><span class="hourlbl" id="hourLbl"></span></div>
      <div class="row" id="seasons"><label>Saison</label>
        <button class="chip" data-s="auto">Selon la date</button><button class="chip" data-s="spring">Printemps</button><button class="chip" data-s="summer">Été</button><button class="chip" data-s="autumn">Automne</button><button class="chip" data-s="winter">Hiver</button></div>
      <div class="row"><label for="tree">Arbre</label><select id="tree"></select></div>
      <div class="row"><label for="bird">Oiseau</label><select id="bird"></select></div>
      <div class="row" id="themes"><label>Thème</label><button class="chip" data-t="light">Clair</button><button class="chip" data-t="dark">Sombre</button><select id="palette" aria-label="Palette"></select></div>
      <div class="row" id="zooms"><label>Taille</label><button class="chip" data-z="1">Réelle</button><button class="chip" data-z="1.6">× 1,6</button><button class="chip" data-z="2.4">× 2,4</button></div>
    </div>
  </div>
</section>

<section class="demo">
  <h2>Les quatre saisons</h2>
  <p class="hint">Le même oiseau sur le même arbre, au fil de l'année. Au printemps les fleurs et les feuilles tendres, à l'automne les feuilles qui tombent, l'hiver la neige et les rameaux presque nus (sauf les persistants, comme le houx, l'if ou le pin, qui gardent leurs feuilles ; le mélèze et le cyprès chauve, eux, sont nus).</p>
  <div class="grid4" id="four"></div>
</section>

<section class="demo">
  <h2>Les arbres au fil des saisons</h2>
  <p class="hint">Les arbres de l'herbier, saison par saison, avec leurs fruits, chatons et fleurs. Touchez une branche pour la mettre en grand.</p>
  <div class="trees" id="trees"></div>
</section>

<section class="demo">
  <h2>Tout le carnet sur cette branche</h2>
  <p class="hint">Tous les oiseaux posés sur la branche choisie. Touchez-en un pour l'entendre, et pour le mettre en grand en haut de la page.</p>
  <div class="row" id="pools" style="margin-bottom:12px"><button class="chip" data-p="all">Tous</button><button class="chip" data-p="day">Visiteurs du jour</button><button class="chip" data-p="night">Visiteurs de la nuit</button></div>
  <div class="gridall" id="all"></div>
</section>

<section class="demo">
  <h2>Les 14 jours suivants</h2>
  <p class="hint">Le vrai tirage, à partir de la date choisie : saison, arbre du jour et visiteur du jour (et de la nuit). Touchez une journée pour l'afficher en grand.</p>
  <div class="days" id="days"></div>
</section>

<script>
${helpers}
${addDays}
${birds}
${palettes}
${season}
${treeAt}
const makeBranch = new Function('shownTree', 'shownSeason', 'today', '$', ${JSON.stringify(branch + '\nreturn paintBranch;')});
const PERCH = ${JSON.stringify(perch.replace(/ id="[^"]*"/g, ''))};
const SEASONS = { spring: 'printemps', summer: 'été', autumn: 'automne', winter: 'hiver' };
const RAR = ['', 'commun', 'peu commun', 'rare', 'très rare'];
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const st = { date: new Date(), hour: 0, season: 'auto', tree: '', bird: '', pool: 'all', zoom: 1.6, theme: '', palette: 'mesange' };
try { Object.assign(st, JSON.parse(localStorage.getItem('mesange-simulateur') || '{}'), { date: new Date() }); } catch (e) { }
// réglages possibles dans l'adresse : simulateur.html#tree=chene&season=autumn&bird=buse&zoom=2.4&date=2026-10-08&hour=14
try { const q = new URLSearchParams(location.hash.slice(1)); for (const k of ['tree', 'season', 'bird', 'theme', 'palette', 'pool']) if (q.has(k)) st[k] = q.get(k); if (q.has('zoom')) st.zoom = +q.get('zoom'); if (q.has('date')) { const [y, m, d] = q.get('date').split('-').map(Number); st.date = new Date(y, m - 1, d); } if (q.has('hour')) st.hour0 = +q.get('hour'); } catch (e) { }
const save = () => { try { const { date, ...rest } = st; localStorage.setItem('mesange-simulateur', JSON.stringify(rest)); } catch (e) { } };

const at = (d, h) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(h), Math.round((h % 1) * 60));
const seasonFor = d => st.season === 'auto' ? seasonOf(d) : st.season;
const treeFor = d => st.tree ? TREES.find(t => t.id === st.tree) : treeAt(d);
const birdFor = d => st.bird ? BIRDS.find(b => b.id === st.bird) : visitorAt(at(d, st.hour));

// remplit une perche : saison, feuilles de l'arbre (code de l'appli), oiseau
function paintPerch(el, bird, tree, season) {
  const p = el.querySelector('.perch');
  p.dataset.season = season;
  makeBranch(() => tree, () => season, () => st.date, () => p.querySelector('.tree-leaves'))();
  const v = p.querySelector('.visitor');
  v.innerHTML = '<span class="flip"><span class="wig">' + birdSVG(bird) + '</span></span>';
  v.dataset.b = bird.id; v.setAttribute('aria-label', 'Faire chanter : ' + bird.name);
}
function mini(bird, tree, season, cap, extra = '') {
  return '<div class="mini' + extra + '" data-b="' + bird.id + '" role="button" tabindex="0"><div class="stage">' + PERCH + '</div><div class="cap">' + cap + '</div></div>';
}

let cur;
function sing(b, el) {
  try { if (cur) cur.pause(); cur = new Audio('../sounds/' + b.id + '.mp3'); cur.play().catch(() => { }); } catch (e) { }
  const w = el && el.querySelector('.visitor');
  if (!w) return;
  w.classList.remove('sing'); void w.offsetWidth; w.classList.add('sing'); setTimeout(() => w.classList.remove('sing'), 1050);
  w.classList.add('happy'); if (!b.night) w.classList.add('talk');
  const a = cur, off = () => w.classList.remove('happy', 'talk');
  if (a) { a.addEventListener('ended', off, { once: true }); a.addEventListener('pause', off, { once: true }); }
  setTimeout(off, 9000);
}

function applyTheme() {
  const r = document.documentElement;
  if (st.theme) r.setAttribute('data-theme', st.theme); else r.removeAttribute('data-theme');
  const dark = st.theme ? st.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const P = PALETTES[st.palette] || PALETTES.mesange, vals = P[dark ? 'dark' : 'light'];
  THEME_TOKENS.forEach(t => r.style.removeProperty('--' + t));
  if (vals) for (const [k, v] of Object.entries(vals)) r.style.setProperty('--' + k, v);
}

function render() {
  const d = st.date, s = seasonFor(d), t = treeFor(d), b = birdFor(d);
  // en-tête
  const m = d.toLocaleDateString('fr-FR', { month: 'long' });
  $('#tMain').textContent = m[0].toUpperCase() + m.slice(1); $('#tSub').textContent = d.getFullYear(); $('#todayNum').textContent = d.getDate();
  // l'en-tête est dessiné à la largeur d'un téléphone (390 px), puis agrandi sans dépasser la place disponible
  const ph = $('#phone'), zw = $('#zoomwrap'), z = Math.min(st.zoom, zw.parentElement.clientWidth / 390);
  ph.style.transform = 'scale(' + z + ')'; zw.style.height = (ph.offsetHeight * z) + 'px'; zw.style.width = (390 * z) + 'px';
  const p = $('#phone .perch'); p.dataset.season = s;
  makeBranch(() => t, () => s, () => d, () => $('#treeLeaves'))();
  const v = $('#visitor'); v.innerHTML = '<span class="flip"><span class="wig">' + birdSVG(b) + '</span></span>'; v.dataset.b = b.id;
  const night = !!b.night, h = st.hour;
  $('#info').innerHTML = esc(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + ' à ' + $('#hourLbl').textContent +
    ' · <b>' + SEASONS[s] + '</b>' + (st.season === 'auto' ? '' : ' (forcé)') +
    ' · feuilles de <b>' + esc(t.name.toLowerCase()) + '</b>' + (st.tree ? ' (forcé)' : ' (arbre du jour)') +
    ' · <b>' + esc(b.name) + '</b>' + (st.bird ? ' (forcé)' : night ? ' (visiteur de la nuit)' : ' (visiteur du jour)') + ' <span class="rtag r' + b.r + '">' + RAR[b.r] + '</span>';
  // quatre saisons
  const four = $('#four');
  four.innerHTML = Object.keys(SEASONS).map(k => mini(b, t, k, '<b>' + SEASONS[k][0].toUpperCase() + SEASONS[k].slice(1) + '</b><span>' + esc(t.name) + '</span>', k === s ? ' cur' : '')).join('');
  [...four.children].forEach((el, i) => paintPerch(el, b, t, Object.keys(SEASONS)[i]));
  // tous les arbres × saisons
  const tr = $('#trees'), K4 = Object.keys(SEASONS), cells = [];
  tr.innerHTML = '<span class="th"></span>' + K4.map(k => '<span class="th">' + SEASONS[k] + '</span>').join('') + TREES.map(tt => '<span class="tn">' + esc(tt.name) + '<small>' + esc(tt.latin) + '</small></span>' +
    K4.map(k => { cells.push([tt, k]); return '<div class="mini' + (tt.id === t.id && k === s ? ' cur' : '') + '" data-b="' + b.id + '" data-t="' + tt.id + '" data-s="' + k + '" role="button" tabindex="0"><div class="stage">' + PERCH + '</div><div class="cap"><span>' + esc(fruitNote(tt, k) || '—') + '</span></div></div>'; }).join('')).join('');
  [...tr.querySelectorAll('.mini')].forEach((el, i) => paintPerch(el, b, cells[i][0], cells[i][1]));
  // tout le carnet
  const list = BIRDS.filter(x => st.pool === 'all' || (st.pool === 'night') === !!x.night);
  const all = $('#all');
  all.innerHTML = list.map(x => mini(x, t, s, '<b>' + esc(x.name) + '</b><span>' + RAR[x.r] + (x.night ? ' · nuit' : '') + '</span>', x.id === b.id ? ' cur' : '')).join('');
  [...all.children].forEach((el, i) => paintPerch(el, list[i], t, s));
  // 14 jours
  const days = $('#days'), rows = [];
  for (let i = 1; i <= 14; i++) {
    const dd = addDays(new Date(d.getFullYear(), d.getMonth(), d.getDate()), i), ss = seasonOf(dd), tt = treeAt(dd), bd = visitorAt(at(dd, 12)), bn = visitorAt(at(dd, 22));
    rows.push({ dd, ss, tt, bd, bn });
  }
  days.innerHTML = rows.map(r => '<div class="day" role="button" tabindex="0" data-k="' + key(r.dd) + '"><span class="d"><b>' + esc(r.dd.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })) + '</b><small>' + SEASONS[r.ss] + ' · ' + esc(r.tt.name) + '</small></span>' +
    '<span class="who">☀ ' + esc(r.bd.name) + ' <span class="rtag r' + r.bd.r + '">' + RAR[r.bd.r] + '</span><br><small>☾ ' + esc(r.bn.name) + '</small></span><div class="stage">' + PERCH + '</div></div>').join('');
  [...days.children].forEach((el, i) => paintPerch(el, rows[i].bd, rows[i].tt, rows[i].ss));
  // contrôles
  document.querySelectorAll('#seasons .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.s === st.season));
  document.querySelectorAll('#pools .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.p === st.pool));
  document.querySelectorAll('#zooms .chip').forEach(c => c.setAttribute('aria-pressed', +c.dataset.z === st.zoom));
  const dark = st.theme ? st.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.querySelectorAll('#themes .chip').forEach(c => c.setAttribute('aria-pressed', (c.dataset.t === 'dark') === dark));
  $('#tree').value = st.tree; $('#bird').value = st.bird; $('#palette').value = st.palette; $('#date').value = key(d);
  save(); fit();
}
// les petites branches prennent toute la largeur de leur case
function fit() { document.querySelectorAll('.mini .stage').forEach(s => { s.style.zoom = s.parentElement.clientWidth / 400; }); if (innerWidth <= 700) document.querySelectorAll('.day .stage').forEach(s => { s.style.zoom = Math.min(1, (s.parentElement.clientWidth - 20) / 400); }); else document.querySelectorAll('.day .stage').forEach(s => { s.style.zoom = ''; }); }

// listes
$('#tree').innerHTML = '<option value="">Arbre du jour (tirage)</option>' + TREES.map(t => '<option value="' + t.id + '">' + esc(t.name) + '</option>').join('');
const opt = l => l.slice().sort((a, b) => a.name.localeCompare(b.name, 'fr')).map(b => '<option value="' + b.id + '">' + esc(b.name) + '</option>').join('');
$('#bird').innerHTML = '<option value="">Visiteur du moment (tirage)</option><optgroup label="Jour">' + opt(BIRDS.filter(b => !b.night)) + '</optgroup><optgroup label="Nuit">' + opt(BIRDS.filter(b => b.night)) + '</optgroup>';
$('#palette').innerHTML = Object.entries(PALETTES).map(([k, p]) => '<option value="' + k + '">Palette ' + esc(p.name) + '</option>').join('');
if (!TREES.some(t => t.id === st.tree)) st.tree = '';
if (!BIRDS.some(b => b.id === st.bird)) st.bird = '';

const setHour = h => { st.hour = h; $('#hour').value = h; $('#hourLbl').textContent = String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0'); };
const n0 = new Date(); setHour(st.hour0 != null ? st.hour0 : n0.getHours() + Math.floor(n0.getMinutes() / 15) / 4); delete st.hour0;
$('#hour').oninput = e => { setHour(+e.target.value); render(); };
$('#date').onchange = e => { const [y, m, dd] = e.target.value.split('-').map(Number); if (y) { st.date = new Date(y, m - 1, dd); render(); } };
$('#dPrev').onclick = () => { st.date = addDays(st.date, -1); render(); };
$('#dNext').onclick = () => { st.date = addDays(st.date, 1); render(); };
$('#dToday').onclick = () => { st.date = new Date(); const n = new Date(); setHour(n.getHours() + Math.floor(n.getMinutes() / 15) / 4); render(); };
$('#tree').onchange = e => { st.tree = e.target.value; render(); };
$('#bird').onchange = e => { st.bird = e.target.value; render(); };
$('#palette').onchange = e => { st.palette = e.target.value; applyTheme(); render(); };
document.querySelectorAll('#seasons .chip').forEach(c => c.onclick = () => { st.season = c.dataset.s; render(); });
document.querySelectorAll('#pools .chip').forEach(c => c.onclick = () => { st.pool = c.dataset.p; render(); });
document.querySelectorAll('#zooms .chip').forEach(c => c.onclick = () => { st.zoom = +c.dataset.z; render(); });
document.querySelectorAll('#themes .chip').forEach(c => c.onclick = () => { st.theme = c.dataset.t; applyTheme(); render(); });
// toucher un oiseau : il chante ; dans le carnet, il passe aussi en grand
document.addEventListener('click', e => {
  const vis = e.target.closest('.visitor');
  if (vis && vis.closest('#phone')) { sing(BIRDS.find(b => b.id === vis.dataset.b), $('#phone')); return; }
  const m = e.target.closest('.mini');
  if (m && m.dataset.t) { st.tree = m.dataset.t; st.season = m.dataset.s; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (m) { const b = BIRDS.find(x => x.id === m.dataset.b); if (m.closest('#all')) { st.bird = b.id; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); sing(b, $('#phone')); } else sing(b, m); return; }
  const dy = e.target.closest('.day');
  if (dy) { const [y, mo, dd] = dy.dataset.k.split('-').map(Number); st.date = new Date(y, mo - 1, dd); st.bird = ''; st.tree = ''; st.season = 'auto'; if (st.hour >= 21 || st.hour < 6) setHour(12); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.mini,.day')) { e.preventDefault(); e.target.click(); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); render(); });
applyTheme(); render();
addEventListener('resize', () => { render(); });
</script></body></html>`;
fs.writeFileSync(path.join(root, 'oiseaux', 'simulateur.html'), html);
console.log('oiseaux/simulateur.html généré');
