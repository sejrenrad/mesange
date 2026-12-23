// Génère widgets/apercu.html : aperçu du widget Android de l'agenda dans le navigateur, sans installer l'appli.
// Il reprend la mise en page de res/layout/widget.xml et le même tirage du visiteur que MesangeWidget.java.
// Usage : node tools/apercu_widgets.js   puis   xdg-open widgets/apercu.html
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'agenda.html'), 'utf8');
const a = src.indexOf('const BIRDS'), b = src.indexOf('/* ================= state');
eval('var hash=s=>0;' + src.slice(a, b).replace(/^(const|let) /gm, 'var '));

const entry = b => [b.id, b.name, RARITY_W[b.r], ...(MIGRANTS[b.id] || [])];
const pools = { day: BIRDS.filter(b => !b.night).map(entry), night: BIRDS.filter(b => b.night).map(entry) };
const DATA = JSON.stringify({ pools });

const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Aperçu du widget · Agenda Mésange</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&family=Young+Serif&display=swap">
<style>
:root{--bg:#E4EADD;--surface:#F9FBF5;--ink:#1C2A21;--ink-2:#55665A;--accent:#2C6787;--line:#CCD6C2;
  --w-bg:#F9FBF5;--w-ink:#1C2A21;--w-accent:#2C6787;--w-sub:#55665A;--jw-hud:rgb(249 251 245 / .91);--jw-ink:#1C2A21}
.dark{--w-bg:#18221B;--w-ink:#E3ECE1;--w-accent:#86BCDB;--w-sub:#A6B5A8;--jw-hud:rgb(17 24 19 / .85);--jw-ink:#E3ECE1}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Nunito Sans",system-ui,sans-serif;padding:24px 16px 60px}
.wrap{max-width:1100px;margin:0 auto;display:grid;grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:28px;align-items:start}
@media (max-width:860px){.wrap{grid-template-columns:1fr}}
h1{font-family:"Young Serif",Georgia,serif;font-weight:400;font-size:30px;margin:0 0 4px}
h2{font-family:"Young Serif",Georgia,serif;font-weight:400;font-size:20px;margin:0 0 8px}
.lead{color:var(--ink-2);margin:0 0 20px;max-width:70ch}
/* téléphone */
.phone{width:400px;max-width:100%;aspect-ratio:9/19.5;border-radius:44px;padding:14px;background:#11161A;box-shadow:0 20px 50px rgb(0 0 0 / .3);margin:0 auto}
.screen{position:relative;height:100%;border-radius:32px;overflow:hidden;background:linear-gradient(160deg,#C9D7EE 0%,#8FA9D6 34%,#20263B 60%,#0E1220 100%);padding:16px 14px;display:flex;flex-direction:column;gap:14px}
.status{display:flex;justify-content:space-between;color:#fff;font-weight:700;font-size:13px;padding:0 6px;opacity:.9}
.date{color:#fff;font-size:18px;font-weight:600;padding:18px 8px 6px;text-shadow:0 1px 3px rgb(0 0 0 / .3)}
.dock{margin-top:auto;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:0 8px 14px}
.dock i{display:block;aspect-ratio:1;border-radius:50%;background:rgb(255 255 255 / .85)}
.dock img{width:100%;aspect-ratio:1;border-radius:50%;display:block}
/* widget Agenda (res/layout/widget.xml) */
.wa{display:flex;align-items:center;gap:12px;padding:12px;border-radius:24px;background:var(--w-bg);min-height:86px}
.wa img{width:72px;height:56px;object-fit:contain;flex:none}
.wa .t{min-width:0;display:flex;flex-direction:column}
.wa .when{font-size:12px;font-weight:800;color:var(--w-accent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wa .title{font-size:16px;font-weight:800;color:var(--w-ink);line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.wa .bird{font-size:11px;font-style:italic;color:var(--w-sub);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* panneau de contrôle */
.panel{background:var(--surface);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:14px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
label{font-size:13px;font-weight:700;color:var(--ink-2)}
input[type=range]{width:220px}
select,input[type=text],input[type=number]{font:inherit;padding:6px 10px;border-radius:10px;border:1px solid var(--line);background:#fff}
.btn{font:inherit;font-weight:800;border:0;border-radius:10px;padding:8px 12px;background:#E1E8D8;cursor:pointer}
.btn.on{background:var(--accent);color:#fff}
.real img{width:100%;max-width:420px;border-radius:14px;display:block}
.note{font-size:13px;color:var(--ink-2);margin:0}
fieldset{border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;flex-wrap:wrap;gap:12px}
legend{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--ink-2);padding:0 4px}
</style></head><body>
<h1>Aperçu du widget</h1>
<p class="lead">Le widget de l'appli Mésange, tel qu'il apparaît sur l'écran d'accueil, sans rien installer : l'oiseau du moment (même tirage que sur le téléphone) et le prochain événement. Changez l'heure pour voir passer les visiteurs du jour et de la nuit.</p>
<div class="wrap">
  <div>
    <div class="phone"><div class="screen" id="screen">
      <div class="status"><span id="stClock">14:32</span><span>▾ ◢ ▮</span></div>
      <div class="date" id="stDate">mar. 6 oct.</div>
      <div class="wa" id="wa"><img id="waImg" alt=""><div class="t"><span class="when" id="waWhen"></span><span class="title" id="waTitle"></span><span class="bird" id="waBird"></span></div></div>
      <div class="dock"><img src="../pwa/icon-192.png" alt="Mésange"><i></i><i></i><i></i></div>
    </div></div>
  </div>
  <div class="panel">
    <h2>Régler l'aperçu</h2>
    <div class="row"><label for="hour">Heure</label><input type="range" id="hour" min="0" max="23.75" step="0.25"><b id="hourLbl"></b><button class="btn" id="now">Maintenant</button></div>
    <div class="row"><label><input type="checkbox" id="dark"> thème sombre du téléphone</label></div>
    <fieldset><legend>Agenda</legend>
      <label>Prochain événement <input type="text" id="evTitle" value="Entretien avec Camille"></label>
      <label>Quand <input type="text" id="evWhen" value="Aujourd'hui · 15:00–16:00"></label>
      <label><input type="checkbox" id="evNone"> rien de prévu</label>
    </fieldset>
  </div>
</div>
<script>
const D = ${DATA};
const $ = s => document.querySelector(s);
const hashS = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pad = n => String(n).padStart(2, '0');
const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const phaseOf = h => (h >= 21.5 || h < 5.5) ? 'night' : h < 8 ? 'dawn' : h < 18 ? 'day' : 'dusk';
const seasonOf = m => [2, 3, 4].includes(m) ? 'spring' : [5, 6, 7].includes(m) ? 'summer' : [8, 9, 10].includes(m) ? 'autumn' : 'winter';
function state() {
  const h = +$('#hour').value, now = new Date(); const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Math.floor(h), Math.round((h % 1) * 60));
  return { h, d };
}
// même tirage que l'agenda (visitorAt) et que MesangeWidget.java
function visitor(d) {
  const h = d.getHours(), night = h >= 21 || h < 6, day = new Date(d.getFullYear(), d.getMonth(), d.getDate()); if (night && h < 6) day.setDate(day.getDate() - 1);
  const m = day.getMonth() + 1, pool = (night ? D.pools.night : D.pools.day).filter(b => b.length < 5 || (b[3] <= b[4] ? m >= b[3] && m <= b[4] : m >= b[3] || m <= b[4])), tot = pool.reduce((a, b) => a + b[2], 0);
  let x = hashS((night ? 'nuit:' : 'visiteur:') + dkey(day)) % tot;
  for (const b of pool) { x -= b[2]; if (x < 0) return [b[0], b[1], night]; }
  return [pool[0][0], pool[0][1], night];
}
function drawAgenda(st) {
  const [id, name, night] = visitor(st.d);
  $('#waImg').src = '../android/res/drawable-nodpi/bird_' + id.replace(/-/g, '_') + '.png';
  const none = $('#evNone').checked;
  $('#waWhen').textContent = none ? 'Rien de prévu' : $('#evWhen').value;
  $('#waTitle').textContent = none ? 'Profite de ta journée' : $('#evTitle').value;
  $('#waBird').textContent = name + (night ? ' · visiteur de la nuit' : ' · visiteur du jour');
}
function render() {
  const st = state(), hm = pad(st.d.getHours()) + ':' + pad(st.d.getMinutes());
  $('#hourLbl').textContent = hm; $('#stClock').textContent = hm;
  $('#stDate').textContent = st.d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  document.body.classList.toggle('dark', $('#dark').checked);
  drawAgenda(st);
}
const n0 = new Date(); $('#hour').value = n0.getHours() + Math.floor(n0.getMinutes() / 15) / 4;
document.querySelectorAll('input,select').forEach(el => el.addEventListener('input', render));
$('#now').onclick = () => { const n = new Date(); $('#hour').value = n.getHours() + Math.floor(n.getMinutes() / 15) / 4; render(); };
render();
</script></body></html>`;
fs.mkdirSync(path.join(root, 'widgets'), { recursive: true });
fs.writeFileSync(path.join(root, 'widgets', 'apercu.html'), html);
console.log('widgets/apercu.html généré');
