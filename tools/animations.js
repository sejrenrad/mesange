// Génère oiseaux/animations.html : une vitrine pour voir et déclencher toutes les animations de l'appli.
// Elle réutilise le CSS et le code de dessin/animation d'agenda.html, donc elle reste à jour.
// Usage : node tools/animations.js   puis   xdg-open oiseaux/animations.html
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'agenda.html'), 'utf8');

const css = src.match(/<style>([\s\S]*?)<\/style>/)[1];
const fonts = (src.match(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/) || [''])[0];
const perch = src.match(/<div class="perch">[\s\S]*?<button class="visitor"[^>]*><\/button>\s*<\/div>/)[0];
const cut = (from, to) => { const i = src.indexOf(from), j = src.indexOf(to, i); if (i < 0 || j < 0) throw new Error('introuvable : ' + from); return src.slice(i, j); };
const hashLine = cut('const hash = ', '\n');
const birds = cut('const BIRDS', '/* ================= state');
const cheers = cut('const CHEERS = ', 'function showBubble');
const feathers = cut('function feathers(', 'function flock()');
const flock = cut('function flock()', 'function celebrate(');

const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vitrine des animations · Agenda Mésange</title>${fonts}
<style>${css}
/* ---- mise en page de la vitrine ---- */
html,body{height:auto;overflow:auto}
body{padding:24px 16px 80px;max-width:1100px;margin:0 auto}
h1{font-family:var(--f-display);font-weight:400;font-size:30px;margin:0 0 4px}
h2{font-family:var(--f-display);font-weight:400;font-size:21px;margin:0 0 4px}
.lead{color:var(--ink-2);margin:0 0 22px}
section.demo{background:var(--surface);border-radius:18px;padding:16px;margin-bottom:18px}
section.demo p.hint{margin:0 0 12px}
.ctrl{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.stage{position:relative;background:var(--bg);border-radius:14px;padding:6px 16px 10px;overflow:hidden}
.stage .perch{margin:0 -16px}
.grid27{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}
.cell27{background:var(--bg);border-radius:12px;padding:6px;text-align:center;font-size:11.5px;font-weight:700;cursor:pointer}
.cell27 svg{width:100%;height:76px}
.cell27:not(.owl) svg{transform:scaleX(-1)}
.fast .eye{animation-duration:1.4s!important}
.bigcard{display:flex;justify-content:center;padding:24px 0 6px}
#app{position:fixed;inset:0;pointer-events:none;z-index:50;max-width:none}
select{max-width:260px}
</style></head><body>
<div id="app"></div>
<h1>Vitrine des animations</h1>
<p class="lead">Toutes les animations de l'appli, en direct. Touchez un oiseau pour l'entendre chanter. Le bouton « Thème » bascule clair / sombre.</p>
<div class="ctrl"><button class="btn soft" id="theme">Thème : auto</button></div>

<section class="demo">
  <h2>1 · L'oiseau du jour sur sa branche</h2>
  <p class="hint">Il saute et penche la tête de temps en temps, cligne des yeux. Touchez-le : il se trémousse, chante et ferme les yeux de joie (^ ^). Choisissez la saison pour voir le décor de la branche.</p>
  <div class="ctrl">
    <select id="perchBird"></select>
    <button class="btn soft" data-season="spring">Printemps</button><button class="btn soft" data-season="summer">Été</button>
    <button class="btn soft" data-season="autumn">Automne</button><button class="btn soft" data-season="winter">Hiver</button>
  </div>
  <div class="stage">${perch}</div>
</section>

<section class="demo">
  <h2>2 · Clignements et yeux rieurs (les <span id="nb"></span> oiseaux)</h2>
  <p class="hint">Chaque oiseau cligne à son propre rythme. « Accélérer » fait cligner tout le monde souvent, pour contrôler. Touchez un oiseau pour le faire chanter.</p>
  <div class="ctrl"><button class="btn soft" id="fast">Accélérer les clignements</button><button class="btn soft" id="happyAll">Tous les yeux rieurs</button><button class="btn soft" id="talkAll">Tous les becs qui parlent</button></div>
  <div class="grid27" id="grid"></div>
</section>

<section class="demo">
  <h2>3 · Fiche de l'oiseau : bulle et trémoussement</h2>
  <p class="hint">Comme quand on ouvre la fiche : la bulle apparaît avec une petite phrase, l'oiseau se trémousse et chante.</p>
  <div class="ctrl"><select id="cardBird"></select><button class="btn primary" id="cardGo">Toucher l'oiseau</button></div>
  <div class="bcard"><button class="art" id="cardArt" style="--x:0"><span class="wig" id="cardSvg"></span><span class="bubble" id="bubble"></span></button></div>
</section>

<section class="demo">
  <h2>4 · Fêtes et récompenses</h2>
  <p class="hint">La pluie de plumes (oiseau ajouté au carnet, anniversaire…) et la volée d'oiseaux (événement joyeux ajouté, ou le jour J).</p>
  <div class="ctrl"><button class="btn primary" id="feath">Pluie de plumes</button><button class="btn primary" id="flockBtn">Volée d'oiseaux</button><button class="btn primary" id="party">Les deux (événement joyeux)</button></div>
  <h2 style="margin-top:14px">Score du quiz en plumes</h2>
  <div class="ctrl"><button class="btn soft" id="quizBtn">Rejouer l'animation (4 / 5)</button></div>
  <div class="quiz-feathers" id="qf"></div>
</section>

<script>
(() => {
const $ = s => document.querySelector(s);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
${hashLine}
${birds}
${cheers}
${feathers}
${flock}
let cur = null;
function sing(b) { try { if (cur) cur.pause(); cur = new Audio('../sounds/' + b.id + '.mp3'); cur.play().catch(() => {}); } catch (e) { } return cur; }
function happy(el) { el.classList.add('happy', 'talk'); const a = cur, off = () => el.classList.remove('happy', 'talk'); if (a) { a.addEventListener('ended', off, { once: true }); a.addEventListener('pause', off, { once: true }); } setTimeout(off, 9000); }
function wiggle(el) { el.classList.remove('sing'); void el.offsetWidth; el.classList.add('sing'); setTimeout(() => el.classList.remove('sing'), 1050); }

// thème
const root = document.documentElement, modes = ['auto', 'light', 'dark']; let mi = 0;
$('#theme').onclick = () => { mi = (mi + 1) % 3; if (modes[mi] === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', modes[mi]); $('#theme').textContent = 'Thème : ' + ({ auto: 'auto', light: 'clair', dark: 'sombre' })[modes[mi]]; };

// listes d'oiseaux
const opts = BIRDS.map(b => '<option value="' + b.id + '">' + b.name + '</option>').join('');
$('#perchBird').innerHTML = opts; $('#cardBird').innerHTML = opts;

// 1. branche
const perch = $('.perch'), vis = $('#visitor');
const paintPerch = () => { const b = BIRDS.find(x => x.id === $('#perchBird').value); vis.innerHTML = '<span class="flip"><span class="wig">' + birdSVG(b) + '</span></span>'; vis.dataset.b = b.id; };
$('#perchBird').onchange = paintPerch; paintPerch();
perch.dataset.season = 'autumn';
document.querySelectorAll('[data-season]').forEach(btn => btn.onclick = () => { perch.dataset.season = btn.dataset.season; });
vis.onclick = () => { const b = BIRDS.find(x => x.id === vis.dataset.b); sing(b); wiggle(vis); happy(vis); };

// 2. grille
$('#nb').textContent = BIRDS.length;
const grid = $('#grid');
grid.innerHTML = BIRDS.map(b => '<div class="cell27' + (b.owl ? ' owl' : '') + '" data-b="' + b.id + '"><span class="wig" style="display:block">' + birdSVG(b) + '</span>' + b.name + '</div>').join('');
grid.querySelectorAll('.cell27').forEach(c => c.onclick = () => { const b = BIRDS.find(x => x.id === c.dataset.b); sing(b); happy(c); });
$('#fast').onclick = e => { grid.classList.toggle('fast'); e.target.textContent = grid.classList.contains('fast') ? 'Rythme normal' : 'Accélérer les clignements'; };
$('#happyAll').onclick = e => { const on = !grid.classList.contains('happy'); grid.classList.toggle('happy', on); e.target.textContent = on ? 'Yeux normaux' : 'Tous les yeux rieurs'; };
$('#talkAll').onclick = e => { const on = !grid.classList.contains('talk'); grid.classList.toggle('talk', on); e.target.textContent = on ? 'Becs fermés' : 'Tous les becs qui parlent'; };

// 3. fiche
const art = $('#cardArt');
const paintCard = () => { const b = BIRDS.find(x => x.id === $('#cardBird').value); $('#cardSvg').innerHTML = birdSVG(b); return b; };
$('#cardBird').onchange = paintCard; paintCard();
$('#cardGo').onclick = art.onclick = () => {
  const b = paintCard(), el = $('#bubble'), L = b.night ? CHEERS_NIGHT : CHEERS;
  el.classList.remove('show'); void el.offsetWidth; el.textContent = L[Math.floor(Math.random() * L.length)]; el.classList.add('show');
  sing(b); wiggle(art); happy(art);
};

// 4. fêtes
const colors = ['#F2C81E', '#E0702E', '#3C7FC4', '#E1625A', '#7C9A3A', '#D8A0A8'];
$('#feath').onclick = () => feathers(colors, 46);
$('#flockBtn').onclick = () => flock();
$('#party').onclick = () => { flock(); feathers(colors, 46); };
const quiz = () => { $('#qf').innerHTML = [0, 1, 2, 3, 4].map(i => featherSVG(i < 4 ? ['#3C7FC4', '#F2C522', '#E0702E', '#7C9A3A', '#B03A6B'][i] : 'var(--line)', 'qf' + (i < 4 ? ' on' : ''))).join(''); };
$('#quizBtn').onclick = quiz; quiz();
})();
</script></body></html>`;

fs.mkdirSync(path.join(root, 'oiseaux'), { recursive: true });
fs.writeFileSync(path.join(root, 'oiseaux', 'animations.html'), html);
console.log('oiseaux/animations.html généré');
