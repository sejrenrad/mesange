// Génère oiseaux/planche-v2.html : chaque oiseau « avant » (agenda.html) et « après » (tools/v2/agenda.html, moteur de dessin
// et animations v2 de tools/v2/anim.css). La page est animée : repos, chant au toucher, bouton « Tout le monde chante ».
// node tools/planche_v2.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function load(f) {
  const src = fs.readFileSync(path.join(root, f), 'utf8'), a = src.indexOf('const BIRDS'), b = src.indexOf('/* ================= state');
  return new Function('hash', src.slice(a, b).replace(/^(const|let) /gm, 'var ') + ';return {BIRDS,birdSVG}')(fnv);
}
const V1 = load('agenda.html'), V2 = load('tools/v2/agenda.html'), anim = fs.readFileSync(path.join(root, 'tools/v2/anim.css'), 'utf8');
// identifiants de découpe distincts par volet (sinon les SVG d'un volet réutilisent les formes d'un autre)
const pre = (svg, q) => svg.replace(/(id="|url\(#)b(\d+)/g, '$1' + q + '$2');
// volet « avant » : classes renommées (o-…) pour garder les animations actuelles, sans recevoir les nouvelles
const old = svg => svg.replace(/class="(eye-happy|eye|beak-lo|wg|ow-clip|ow ow-r|ow ow-l)"/g, (m, c) => `class="${c.split(' ').map(x => 'o-' + x).join(' ')}"`);
const cards = V1.BIRDS.map((x, i) => `<figure class="${x.owl ? 'owl' : ''}" tabindex="0" role="button" aria-label="Faire chanter : ${x.name}"><div class="pane"><span class="o-wig">${old(pre(V1.birdSVG(x), 'a'))}</span><span class="lbl">avant</span></div><div class="pane new"><span class="wig">${pre(V2.birdSVG(V2.BIRDS[i]), 'n')}</span><span class="lbl">après</span></div>
  <div class="pane dark"><span class="wig">${pre(V2.birdSVG(V2.BIRDS[i]), 'd')}</span><span class="lbl">après, sombre</span></div><figcaption>${x.name}</figcaption></figure>`).join('');
fs.writeFileSync(path.join(root, 'oiseaux', 'planche-v2.html'), `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Oiseaux v2</title><style>
:root{--bg:#E4EADD;--card:#F9FBF5;--pane:#ECF0E6;--new:#F3F6EC;--ring:#9DBB84;--ink:#1C2A21;--sub:#55665A;--accent:#2C6787;--accent-ink:#fff}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#0C120E;--card:#18221B;--pane:#DDE4D5;--new:#EEF3E6;--ring:#7FA567;--ink:#E8EEE6;--sub:#9DB0A2;--accent:#A9C6EA;--accent-ink:#10202E}}
:root[data-theme="dark"]{--bg:#0C120E;--card:#18221B;--pane:#DDE4D5;--new:#EEF3E6;--ring:#7FA567;--ink:#E8EEE6;--sub:#9DB0A2;--accent:#A9C6EA;--accent-ink:#10202E}
*{box-sizing:border-box}body{margin:0;padding:24px 16px;background:var(--bg);font-family:"Nunito Sans",system-ui,sans-serif;color:var(--ink)}
h1{font:400 28px Georgia,serif;margin:0 0 6px}p{margin:0 0 12px;color:var(--sub);max-width:72ch;line-height:1.5}
.bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 0;margin-bottom:8px;background:var(--bg)}
button{font:inherit;font-weight:800;font-size:14px;height:40px;padding:0 14px;border:0;border-radius:10px;background:var(--accent);color:var(--accent-ink);cursor:pointer}
button[aria-pressed="false"]{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--sub)}
button:active{transform:scale(.97)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,520px),1fr));gap:14px}
figure{margin:0;background:var(--card);border-radius:16px;padding:10px;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;cursor:pointer;-webkit-tap-highlight-color:transparent}
figure:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.pane{position:relative;border-radius:12px;aspect-ratio:1/1;background:var(--pane);min-width:0;overflow:hidden}.pane svg{width:100%;height:100%;transform:scaleX(-1);display:block;overflow:visible}
.pane .lbl{position:absolute;left:8px;top:6px;font-size:11px;color:#55665A}
.new{background:var(--new);outline:2px solid var(--ring);outline-offset:-2px}
.dark{background:#111813;--bird-edge:rgb(255 255 255 / .28);--beak-edge:rgb(255 255 255 / .7)}.dark .lbl{color:#9DB0A2}
figcaption{grid-column:1/-1;font-weight:700;font-size:15px}
/* seules les cartes visibles sont animées */
figure:not(.on) *{animation:none!important}
${anim}
/* volet « avant » : les animations actuelles de l'appli */
.o-eye{transform-box:fill-box;transform-origin:50% 50%;animation:blink 5s ease-in-out infinite}
.happy .o-eye{animation:blinkH 4s ease-in-out infinite,eyeOpen 4s step-end infinite!important;animation-delay:0s!important}
.happy .o-eye-happy{animation:eyeHappy 4s step-end infinite}
.o-beak-lo{transform-box:fill-box;transform-origin:0% 0%}.talk .o-beak-lo{animation:oChatter .24s ease-in-out infinite alternate}
@keyframes oChatter{from{transform:rotate(0)}to{transform:rotate(16deg)}}
.o-wg{transform-box:fill-box;transform-origin:88% 12%}.happy .o-wg{animation:oFlutter .18s ease-in-out infinite alternate}
@keyframes oFlutter{from{transform:rotate(0)}to{transform:rotate(-14deg)}}
.o-ow{transform-box:fill-box}.o-ow-r{transform-origin:35% 5%}.o-ow-l{transform-origin:65% 5%}.happy .o-ow-clip{clip-path:none}
.happy .o-ow-r{animation:oFlapR .45s ease-in-out infinite alternate}.happy .o-ow-l{animation:oFlapL .45s ease-in-out infinite alternate}
@keyframes oFlapR{from{transform:rotate(0)}to{transform:rotate(-13deg)}}@keyframes oFlapL{from{transform:rotate(0)}to{transform:rotate(13deg)}}
.o-wig{display:block;width:100%;height:100%;transform-origin:50% 90%}
.happy .o-wig{animation:oSway 1.1s ease-in-out infinite}
@keyframes oSway{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-1.5px) rotate(-3deg)}}
.sing .o-wig{animation:oWiggle .5s ease-in-out 2}
@keyframes oWiggle{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-2px) rotate(-8deg)}50%{transform:translateY(0) rotate(0)}75%{transform:translateY(-1px) rotate(6deg)}}
@media (prefers-reduced-motion: reduce){.o-eye,.talk .o-beak-lo,.happy .o-wg,.happy .o-ow-r,.happy .o-ow-l,.happy .o-wig,.sing .o-wig,.happy .o-eye-happy{animation:none}.happy .o-eye{animation:none!important}}
</style><h1>Les ${V1.BIRDS.length} oiseaux, proposition v2</h1>
<p>À gauche le dessin et les animations actuels, au milieu la proposition, à droite la proposition sur le thème sombre. Touchez une carte pour faire chanter l'oiseau.</p>
<p>Nouvelles animations : au repos l'oiseau respire, jette un coup d'œil et donne des coups de queue ; en chantant il se redresse et enchaîne plusieurs phrases différentes avec des pauses, chaque espèce avec son répertoire et son tempo, et jamais deux fois du même endroit ; l'aile et la queue bougent à leur propre rythme ; au toucher il fait un petit saut.</p>
<div class="bar"><button type="button" id="all" aria-pressed="false">Tout le monde chante</button><button type="button" id="auto" aria-pressed="true">Chants au hasard</button></div>
<div class="grid">${cards}</div>
<script>
(() => {
  const figs = [...document.querySelectorAll('figure')], timers = new WeakMap();
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '80px' });
  figs.forEach(f => io.observe(f));
  let all = false, auto = true;
  function sing(f, ms) {
    clearTimeout(timers.get(f));
    f.classList.remove('sing'); void f.offsetWidth;
    // chaque chant démarre à un autre endroit du répertoire
    f.style.setProperty('--ph', '-' + (Math.random() * 7).toFixed(2) + 's');
    f.classList.add('happy', 'talk', 'sing');
    if (ms) timers.set(f, setTimeout(() => { if (!all) f.classList.remove('happy', 'talk', 'sing'); }, ms));
  }
  const tap = f => sing(f, 11000);
  document.querySelector('.grid').addEventListener('click', e => { const f = e.target.closest('figure'); if (f) tap(f); });
  document.querySelector('.grid').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('figure')) { e.preventDefault(); tap(e.target); } });
  const bAll = document.getElementById('all'), bAuto = document.getElementById('auto');
  bAll.addEventListener('click', () => { all = !all; bAll.setAttribute('aria-pressed', all);
    figs.forEach(f => { clearTimeout(timers.get(f)); if (all) sing(f, 0); else f.classList.remove('happy', 'talk', 'sing'); }); });
  bAuto.addEventListener('click', () => { auto = !auto; bAuto.setAttribute('aria-pressed', auto); });
  // de temps en temps, un oiseau visible se met à chanter tout seul
  setInterval(() => { if (!auto || all || document.hidden) return;
    const v = figs.filter(f => f.classList.contains('on') && !f.classList.contains('happy')); if (v.length) sing(v[Math.floor(Math.random() * v.length)], 7000 + Math.random() * 5000); }, 3200);
})();
</script>`);
console.log(V1.BIRDS.length + ' oiseaux');
// aperçu PNG : chromium-browser --headless=new --no-sandbox --hide-scrollbars --window-size=1500,19000 --screenshot=$PWD/oiseaux/planche-v2.png file://$PWD/oiseaux/planche-v2.html
