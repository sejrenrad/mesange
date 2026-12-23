#!/bin/sh
# Rend la branche de l'en-tête (feuilles, fleurs, fruits, neige) pour chaque arbre et chaque saison,
# en PNG transparents pour le widget Android : android/res/drawable-nodpi/branch_<arbre>_<saison>.png
# On passe par le panneau « La branche » de l'artefact (forcé avec window.claude) puis un canvas.
set -e
cd "$(dirname "$0")/.."
T=tools/.tmp-branch; rm -rf $T; mkdir -p $T android/res/drawable-nodpi
python3 - "$T" <<'P'
import sys
T=sys.argv[1]
h=open('agenda.html').read()
h=h.replace('<head>','<head><script>window.claude={};</script>',1) if '<head>' in h else '<script>window.claude={};</script>'+h
js=r'''
setTimeout(async () => {
  const out = [], trees = [...document.querySelectorAll('#pv-tree option')].map(o => o.value).filter(Boolean);
  const branchCol = getComputedStyle(document.querySelector('.perch')).getPropertyValue('--branch').trim() || '#7A5A40';
  for (const t of trees) for (const s of ['spring', 'summer', 'autumn', 'winter']) {
    const sel = document.getElementById('pv-tree'); sel.value = t; sel.dispatchEvent(new Event('change'));
    document.querySelector('#pv-season [data-s=' + s + ']').click();
    // styles CSS recopiés en attributs (la neige et certains fruits sont colorés par des classes)
    const live = document.querySelector('.perch .branch'), svg = live.cloneNode(true), L = live.querySelectorAll('*'), C = svg.querySelectorAll('*');
    L.forEach((el, i) => { const cs = getComputedStyle(el); if (cs.display === 'none') { C[i].setAttribute('data-drop', '1'); return; }
      for (const k of ['fill', 'stroke', 'opacity', 'stroke-width']) C[i].setAttribute(k, cs.getPropertyValue(k));
      if (cs.filter && cs.filter !== 'none') C[i].setAttribute('style', 'filter:' + cs.filter); });
    svg.querySelectorAll('[data-drop]').forEach(e => e.remove());
    let x = new XMLSerializer().serializeToString(svg).replace(/var\(--branch\)/g, branchCol);
    x = x.replace('<svg ', '<svg width="1200" height="90" ');
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x);
    await img.decode();
    const c = document.createElement('canvas'); c.width = 1200; c.height = 90; c.getContext('2d').drawImage(img, 0, 0, 1200, 90);
    out.push(t + '|' + s + '|' + c.toDataURL('image/png'));
  }
  const pre = document.createElement('pre'); pre.id = 'OUT'; pre.textContent = out.join('\n'); document.body.appendChild(pre);
}, 1500);
'''
i=h.rfind('</body>')
open(T+'/p.html','w').write(h[:i]+'<script>'+js+'</script>'+h[i:])
P
timeout 300 chromium-browser --headless --disable-gpu --window-size=1100,900 --virtual-time-budget=60000 --dump-dom "file://$PWD/$T/p.html" 2>/dev/null > $T/dom.html
python3 - "$T" <<'P'
import sys,re,base64,html
T=sys.argv[1]
m=re.search(r'<pre id="OUT">(.*?)</pre>',open(T+'/dom.html').read(),re.S)
n=0
for line in html.unescape(m.group(1)).split('\n'):
    t,s,d=line.split('|',2)
    open(f"android/res/drawable-nodpi/branch_{t.replace('-','_')}_{s}.png",'wb').write(base64.b64decode(d.split(',',1)[1])); n+=1
print(n,'branches rendues')
P
pngquant --force --ext .png --quality 70-95 android/res/drawable-nodpi/branch_*.png 2>/dev/null || true
rm -rf $T
