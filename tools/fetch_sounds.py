# Récupère et prépare des chants d'oiseaux libres depuis Wikimedia Commons.
# Usage : python3 fetch_sounds.py id:"Nom latin":mot-clé [...]   → ../sounds/<id>.mp3 + crédits dans ../sounds/credits.json
import json, os, re, subprocess, sys, time, array, urllib.parse, urllib.request, urllib.error
UA = {'User-Agent': 'MesangeAgenda/1.0 (personal calendar app; contact via claude.ai) python-urllib'}
HERE = os.path.dirname(os.path.abspath(__file__)); CACHE = os.path.join(HERE, '.cache'); OUT = os.path.join(HERE, '..', 'sounds')
def get(url):
    for i in range(6):
        try:
            time.sleep(8); return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            print('  limite atteinte, pause', 60 * (i + 1), 's', flush=True); time.sleep(60 * (i + 1))
    raise SystemExit('trop de refus : ' + url)
def api(**p):
    p['format'] = 'json'
    return json.loads(get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p)))
def pick(latin, kw):
    r = api(action='query', list='search', srnamespace=6, srlimit=40, srsearch=f'"{latin}" filetype:audio')
    titles = [h['title'] for h in r['query']['search']]
    best = None
    for i in range(0, len(titles), 20):
        info = api(action='query', titles='|'.join(titles[i:i + 20]), prop='imageinfo', iiprop='url|size|extmetadata')
        for p in info['query']['pages'].values():
            ii = p['imageinfo'][0]; md = ii['extmetadata']; lic = md.get('LicenseShortName', {}).get('value', '')
            if 'NC' in lic or 'ND' in lic or ii['size'] > 5_000_000: continue
            d = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', md.get('ImageDescription', {}).get('value', ''))).lower() + ' ' + p['title'].lower()
            if latin.lower() not in d.replace('_', ' '): continue          # nom latin complet, pas un fragment
            if os.environ.get('STRICT') and latin.lower() not in p['title'].lower().replace('_', ' '): continue  # STRICT=1 : l'espèce doit être dans le titre
            if 'soundscape' in d or 'sonus naturalis' in d: continue  # pas d'ambiance générale
            if re.search(r'pronunciation|prononciation|lingua libre|^file:(ll-q|[a-z]{2}(-[a-z]{2})?-)', d + ' ' + p['title'].lower()): continue  # pas de prononciation du nom
            sc = sum(3 for k in kw.split('|') if k in d) - (2 if 'juvenile' in d or 'begging' in d or 'alarm' in d else 0)
            artist = re.sub(r'<[^>]+>', '', md.get('Artist', {}).get('value', '')).split('\n')[0].strip()
            if not artist or 'unknown author' in artist.lower(): continue  # crédit obligatoire, auteur connu
            c = (sc, p['title'], ii['url'].split('?')[0], lic, artist, ii['descriptionurl'])
            if not best or c[0] > best[0]: best = c
    return best
def clip(bid, raw, low=True, secs=8):
    band = 'highpass=f=200,lowpass=f=2500' if low else 'highpass=f=1500'
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', raw, '-ac', '1', '-ar', '8000', '-af', band, '-f', 's16le', '-'], capture_output=True).stdout
    a = array.array('h', pcm); hop = 2000
    e = [sum(x * x for x in a[i:i + hop]) / hop for i in range(0, len(a) - hop, hop)]
    W = min(secs * 4, len(e)); best = max(range(0, len(e) - W + 1), key=lambda i: sum(e[i:i + W])) if len(e) > W else 0
    start, length = best / 4, W / 4
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(start), '-t', str(length), '-i', raw, '-ac', '1', '-ar', '32000',
                    '-af', f'highpass=f=100,loudnorm=I=-16:TP=-1.5,afade=t=in:d=0.25,afade=t=out:st={max(0, length - .5)}:d=0.5',
                    '-c:a', 'libmp3lame', '-b:a', '72k', os.path.join(OUT, bid + '.mp3')], check=True)
    return start, length
credits_path = os.path.join(OUT, 'credits.json')
credits = json.load(open(credits_path)) if os.path.exists(credits_path) else {}
for arg in sys.argv[1:]:
    bid, latin, kw = arg.split(':')
    c = pick(latin, kw)
    if not c: print(bid, ': rien trouvé'); continue
    raw = os.path.join(CACHE, bid + '.' + c[2].rsplit('.', 1)[1])
    try:
        if not os.path.exists(raw): data = get(c[2]); open(raw, 'wb').write(data)  # écrit seulement un fichier complet
        s, l = clip(bid, raw)
    except Exception as e:                                        # une espèce en échec ne bloque pas les suivantes
        if os.path.exists(raw): os.remove(raw)
        print(bid, ': échec', e, flush=True); continue
    credits[bid] = {'a': c[4] or 'Inconnu', 'l': c[3], 'u': c[5], 'file': c[1][5:]}
    json.dump(credits, open(credits_path, 'w'), ensure_ascii=False, indent=1)
    print(f'{bid:12} [{c[0]}] {c[1][5:70]} | {c[3]} | {c[4][:30]} | extrait {s:.1f}+{l:.1f}s', flush=True)
