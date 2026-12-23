# Propositions d'icône « mésange + agenda » (n'écrase pas logo/logo.svg).
# Usage : make_icon.py <a|b|c> <sortie.svg> [fg:<échelle> | bg | mask:<échelle>]
#   (rien) icône complète · fg = premier plan seul (icône adaptative Android) · bg = fond seul · mask = fond + premier plan réduit (PWA maskable)
# L'oiseau, ses couleurs et le fond sont repris tels quels de ../make_logo.py.
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '..', 'make_logo.py'), encoding='utf-8').read()
src = src[:src.index('# modes')].replace('out = sys.argv[1]', '')
ns = {'sys': sys}
exec(src, ns)
INK, defs, background = ns['INK'], ns['defs'], ns['background']
# l'oiseau sans son ombre au sol (chaque proposition pose sa propre ombre)
bird = re.sub(r'<!-- ombre douce -->\s*<ellipse[^>]*/>', '', ns['bird'])

BLUE, CREAM, CREAM2, LEAF, LEAF2, YELLOW = '#2C6787', '#FBF6E8', '#EFE6CF', '#CFE3B4', '#A9CF86', '#F6D23A'

def place(x, y, k, rot=0):
    """oiseau (repère 512, pattes vers y=412) réduit d'un facteur k, pattes centrées en (x, y)"""
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({k}) translate(-266 -412)">{bird}</g>'

def shadow(cx, cy, rx, ry=None, op=.28):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry or rx * .12}" fill="#2F4A1E" opacity="{op}" filter="url(#blur8)"/>'

def ring(x, y):
    # anneau de reliure : boucle sombre qui passe derrière l'en-tête
    return (f'<rect x="{x - 9}" y="{y - 30}" width="18" height="52" rx="9" fill="{INK}"/>'
            f'<rect x="{x - 3.5}" y="{y - 24}" width="7" height="34" rx="3.5" fill="#7C8C84"/>')

def digit_paths(text, x, y, h, w=None):
    """chiffres tracés au trait arrondi (indépendants des polices) ; x = centre, y = bas"""
    G = {  # repère 0..10 (largeur 0..6)
        '1': 'M1.4 2.2 L3.6 0 L3.6 10',
        '2': 'M0.4 2.4 C0.8 0.6, 2.2 0, 3.2 0 C4.8 0, 5.8 1.2, 5.8 2.7 C5.8 4.6, 3.6 6.2, 0.4 10 L6 10',
        '4': 'M4.4 10 L4.4 0 L0 7 L6.2 7',
        '5': 'M5.6 0 L1.2 0 L0.8 4.4 C1.6 3.8, 2.6 3.6, 3.4 3.6 C5 3.6, 6 4.9, 6 6.7 C6 8.8, 4.7 10, 3 10 C1.8 10, 0.8 9.4, 0.3 8.4',
    }
    s = h / 10; adv = 7.6 * s; tot = adv * len(text) - 1.6 * s; x0 = x - tot / 2
    out = ''
    for i, ch in enumerate(text):
        ox = x0 + i * adv
        d = re.sub(r'(-?\d*\.?\d+) (-?\d*\.?\d+)', lambda m: f'{ox + float(m.group(1)) * s:.1f} {y - h + float(m.group(2)) * s:.1f}', G[ch])
        out += f'<path d="{d}"/>'
    return out

def page(x, y, w, h, head, r=34, rings=(), body=''):
    """feuille de calendrier : contour encre, en-tête bleu, anneaux, contenu"""
    cid = f'pg{x}{y}'
    s = f'<clipPath id="{cid}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/></clipPath>'
    s += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{INK}" stroke="{INK}" stroke-width="13"/>'
    s += f'<g clip-path="url(#{cid})"><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{CREAM}"/>'
    s += f'<rect x="{x}" y="{y + h - 26}" width="{w}" height="26" fill="{CREAM2}"/>'
    s += f'<rect x="{x}" y="{y}" width="{w}" height="{head}" fill="{BLUE}"/>'
    s += f'<rect x="{x}" y="{y + head - 8}" width="{w}" height="8" fill="#245670"/>{body}</g>'
    s += ''.join(ring(rx, y) for rx in rings)
    return s

def grid(x0, y0, cols, rows, cell, gap, today=None, rad=9):
    s = ''
    for j in range(rows):
        for i in range(cols):
            col = YELLOW if today == (i, j) else LEAF
            s += f'<rect x="{x0 + i * (cell + gap)}" y="{y0 + j * (cell + gap)}" width="{cell}" height="{cell}" rx="{rad}" fill="{col}"/>'
    return s

def prop_a():
    # A — la mésange perchée sur une page de calendrier à anneaux (grille, jour du jour en jaune)
    body = grid(170, 334, 4, 2, 34, 12, today=(2, 1), rad=8)
    s = shadow(258, 444, 160, 14)
    s += page(116, 268, 280, 160, 52, r=30, rings=(162, 350), body=body)
    s += place(262, 284, .62)
    return s

def prop_b():
    # B — éphéméride : grand numéro du jour, la mésange posée sur le coin de la page
    num = f'<g fill="none" stroke="{BLUE}" stroke-width="27" stroke-linecap="round" stroke-linejoin="round">{digit_paths("12", 196, 414, 122)}</g>'
    s = shadow(236, 456, 160, 14)
    s += page(86, 216, 220, 228, 56, r=30, rings=(130, 262), body=num)
    s += place(306, 238, .55)
    return s

def prop_c():
    # C — la mésange devant une carte-calendrier inclinée
    body = grid(254, 194, 3, 3, 34, 10, today=(1, 1), rad=7)
    s = shadow(258, 440, 170, 14)
    s += f'<g transform="rotate(8 315 228)">{page(220, 126, 190, 204, 52, r=28, rings=(264, 368), body=body)}</g>'
    s += place(232, 420, .62)
    return s

# facteur d'ajustement de chaque composition pour tenir dans la zone sûre (disque central)
FIT = {'a': .9, 'b': .82, 'c': .88}
PROPS = {'a': prop_a, 'b': prop_b, 'c': prop_c}
which, out = sys.argv[1], sys.argv[2]
mode = sys.argv[3] if len(sys.argv) > 3 else ''
fg = f'<g transform="translate(256 262) scale({FIT[which]}) translate(-256 -262)">{PROPS[which]()}</g>'
head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">' + defs
scaled = lambda k: f'<g transform="translate(256 256) scale({k}) translate(-256 -256)">{fg}</g>'
if mode.startswith('fg:'): svg = head + scaled(float(mode[3:])) + '</svg>'
elif mode == 'bg': svg = head + background + '</svg>'
elif mode.startswith('mask:'): svg = head + background + scaled(float(mode[5:])) + '</svg>'
else: svg = head + background + fg + '</svg>'
open(out, 'w', encoding='utf-8').write(svg)
