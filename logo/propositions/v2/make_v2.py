# Icône « Agenda Mésange » — 5 concepts flat (refonte complète).
# Usage : make_v2.py <1..5> <sortie.svg> [full | fg | bg | mask]
#   full = icône complète (fond + premier plan) · fg = premier plan seul, réduit à la zone sûre (icône adaptative Android)
#   bg = fond seul · mask = fond + premier plan réduit (icône « maskable » de la PWA)
import sys

# palette (celle de l'appli : vert printemps, bleu mésange, jaune, crème)
GREEN, GREEN2, GREEN3 = '#9DCB6B', '#B9DB8E', '#6FA14A'
BLUE, BLUE_D = '#2C6787', '#1F4F69'
CAP, WING, NAVY = '#3B82CF', '#4A8CD4', '#1F2B4D'
YELLOW, BACK = '#F4CF35', '#8FB04A'
CREAM, CREAM2, WHITE = '#FBF6E8', '#EFE5CC', '#FFFFFF'
BEAK, LEG = '#2E3338', '#7A8AA0'
SAFE = .76   # réduction du premier plan pour l'icône adaptative / maskable (disque sûr ≈ 61 % du côté)

_n = [0]
def uid(p='c'):
    _n[0] += 1
    return f'{p}{_n[0]}'

def mesange(x, y, s=1, flip=False, wing=True, legs=True, tail=True, body=True):
    """mésange bleue flat vue de profil (tournée vers la droite), centre du corps en (x, y)"""
    hb, hc = uid('h'), uid('b')
    g = ''
    if tail:
        g += f'<path d="M-62 18 C-100 30, -132 38, -158 44 C-166 46, -166 60, -156 62 C-124 60, -92 54, -54 44 Z" fill="#3F7FC4"/>'
    if legs:
        g += f'<g stroke="{LEG}" stroke-width="9" stroke-linecap="round" fill="none"><path d="M-14 60 L-16 98 M22 60 L24 98 M-30 98 L0 98 M8 98 L38 98"/></g>'
    if body:
        g += f'<clipPath id="{hc}"><ellipse cx="0" cy="0" rx="88" ry="74"/></clipPath>'
        g += f'<ellipse cx="0" cy="0" rx="88" ry="74" fill="{YELLOW}"/>'
        g += f'<g clip-path="url(#{hc})"><path d="M-120 -90 L60 -90 C40 -40, -10 -6, -120 6 Z" fill="{BACK}"/></g>'
    if wing is True:
        g += f'<path d="M30 -24 C6 -52, -60 -48, -104 6 C-62 30, -6 30, 26 10 C40 0, 40 -14, 30 -24 Z" fill="{WING}"/>'
        g += f'<path d="M14 -30 C2 -14, 0 2, 8 16" stroke="{WHITE}" stroke-width="9" stroke-linecap="round" fill="none"/>'
    elif wing:
        g += wing
    # tête : visage blanc, calotte bleue, bandeau et collier bleu nuit
    g += f'<clipPath id="{hb}"><circle cx="52" cy="-64" r="62"/></clipPath>'
    g += f'<circle cx="52" cy="-64" r="62" fill="{NAVY}"/>'
    g += f'<g clip-path="url(#{hb})">'
    g += f'<circle cx="60" cy="-71" r="57" fill="{WHITE}"/>'
    g += f'<path d="M-20 -150 L140 -150 L140 -94 C110 -92, 70 -90, 40 -92 C20 -94, 0 -90, -20 -82 Z" fill="{CAP}"/>'
    g += f'<path d="M-20 -70 C20 -78, 80 -80, 140 -74 L140 -61 C80 -66, 20 -63, -20 -54 Z" fill="{NAVY}"/>'
    g += '</g>'
    g += f'<circle cx="82" cy="-69" r="14" fill="{WHITE}"/><circle cx="82" cy="-69" r="10" fill="{NAVY}"/><circle cx="85.5" cy="-72.5" r="3.6" fill="{WHITE}"/>'
    g += f'<path d="M110 -74 L138 -64 L110 -54 Z" fill="{BEAK}"/>'
    sx = -s if flip else s
    return f'<g transform="translate({x} {y}) scale({sx} {s})">{g}</g>'

def rings(xs, y, h=46, w=18, col=NAVY):
    return ''.join(f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="{w / 2}" fill="{col}"/>' for x in xs)

# ---------------------------------------------------------------- concepts
def c1():
    """L'aile-page : la mésange porte une page de calendrier en guise d'aile"""
    bg = f'<rect width="512" height="512" fill="{GREEN}"/><circle cx="256" cy="256" r="196" fill="{GREEN2}"/>'
    pg = uid('p')
    page = (f'<g transform="translate(-36 -6) rotate(-14)">'
            f'<clipPath id="{pg}"><rect x="-62" y="-46" width="124" height="104" rx="16"/></clipPath>'
            f'<rect x="-62" y="-46" width="124" height="104" rx="16" fill="{CREAM}"/>'
            f'<g clip-path="url(#{pg})"><rect x="-62" y="-46" width="124" height="30" fill="{BLUE}"/>'
            f'<path d="M62 58 L62 26 L30 58 Z" fill="{CREAM2}"/></g>'
            + ''.join(f'<circle cx="{cx}" cy="{cy}" r="8" fill="{GREEN}"/>' for cx in (-34, -6, 22) for cy in (6, 32) if (cx, cy) != (22, 32))
            + f'<circle cx="22" cy="32" r="13" fill="none" stroke="#E0A81C" stroke-width="6"/>'
            + rings((-30, 30), -46, 34, 14) + '</g>')
    fg = mesange(262, 290, 1.25, wing=page)
    return bg, fg

def c2():
    """Perchée sur le 1 : le chiffre 1 du calendrier devient une branche fleurie"""
    bg = f'<rect width="512" height="512" fill="{BLUE}"/><circle cx="256" cy="256" r="196" fill="#367596"/>'
    one = (f'<path d="M268 222 L268 418" stroke="{CREAM}" stroke-width="66" stroke-linecap="round"/>'
           f'<path d="M268 222 L214 256" stroke="{CREAM}" stroke-width="56" stroke-linecap="round"/>'
           f'<path d="M300 330 C340 300, 380 306, 396 318 C370 344, 334 350, 300 330 Z" fill="{GREEN}"/>'
           f'<path d="M236 376 C200 352, 162 360, 150 372 C178 394, 214 394, 236 376 Z" fill="{GREEN3}"/>')
    fg = one + mesange(262, 150, .82)
    return bg, fg

def c3():
    """Le jour entouré : sur la page du mois, le jour cerclé, c'est la mésange"""
    bg = f'<rect width="512" height="512" fill="{GREEN}"/>'
    pg = uid('p')
    fg = (f'<clipPath id="{pg}"><rect x="106" y="126" width="300" height="276" rx="40"/></clipPath>'
          f'<rect x="106" y="126" width="300" height="276" rx="40" fill="{CREAM}"/>'
          f'<g clip-path="url(#{pg})"><rect x="106" y="126" width="300" height="70" fill="{BLUE}"/></g>'
          + rings((176, 336), 128, 56, 22)
          + ''.join(f'<circle cx="{cx}" cy="{cy}" r="17" fill="{GREEN2}"/>' for cx, cy in ((158, 244), (218, 244), (158, 304), (218, 304), (158, 362), (218, 362)))
          + f'<circle cx="318" cy="306" r="74" fill="none" stroke="#E0A81C" stroke-width="12"/>'
          + mesange(271, 364, .9, body=False, legs=False, tail=False, wing=False))
    return bg, fg

def c4():
    """La grille-oiseau : quatre cases de calendrier qui, ensemble, dessinent la mésange"""
    bg = f'<rect width="512" height="512" fill="{GREEN}"/>'
    cl = uid('k')
    x0, y0, c, gap = 136, 136, 116, 8
    cells = [(x0, y0), (x0 + c + gap, y0), (x0, y0 + c + gap), (x0 + c + gap, y0 + c + gap)]
    fg = f'<clipPath id="{cl}">' + ''.join(f'<rect x="{x}" y="{y}" width="{c}" height="{c}" rx="26"/>' for x, y in cells) + '</clipPath>'
    fg += f'<g clip-path="url(#{cl})"><rect x="{x0}" y="{y0}" width="{2 * c + gap}" height="{2 * c + gap}" fill="{CREAM}"/>'
    cx, cy, R = x0 + c + gap / 2, y0 + c + gap / 2, c - 6
    fg += f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{CAP}"/>'                                   # calotte (haut-gauche)
    fg += f'<path d="M{cx} {cy} L{cx} {cy - R - 2} A{R} {R} 0 0 1 {cx + R + 2} {cy} Z" fill="{WHITE}"/>'   # visage (haut-droite)
    fg += f'<path d="M{cx} {cy} L{cx + R + 2} {cy} A{R} {R} 0 0 1 {cx} {cy + R + 2} Z" fill="{YELLOW}"/>'  # ventre (bas-droite)
    fg += f'<path d="M{cx} {cy} L{cx} {cy + R + 2} A{R} {R} 0 0 1 {cx - R - 2} {cy} Z" fill="{BACK}"/>'    # dos vert (bas-gauche)
    fg += f'<path d="M{cx - 8} {cy + 12} C{cx - 40} {cy + 14}, {cx - 76} {cy + 40}, {cx - 92} {cy + 70} C{cx - 56} {cy + 80}, {cx - 20} {cy + 60}, {cx - 8} {cy + 36} Z" fill="{WING}"/>'
    fg += f'<path d="M{cx} {cy - R - 4} L{cx + R + 4} {cy - R - 4} L{cx + R + 4} {cy - 72} C{cx + 60} {cy - 78}, {cx + 24} {cy - 76}, {cx} {cy - 70} Z" fill="{CAP}"/>'
    fg += f'<path d="M{cx} {cy - 50} C{cx + 40} {cy - 54}, {cx + 80} {cy - 54}, {cx + R + 4} {cy - 50} L{cx + R + 4} {cy - 36} C{cx + 80} {cy - 40}, {cx + 40} {cy - 40}, {cx} {cy - 34} Z" fill="{NAVY}"/>'
    fg += f'<path d="M{cx} {cy - 12} L{cx + R + 4} {cy - 12} L{cx + R + 4} {cy} L{cx} {cy} Z" fill="{NAVY}"/>'
    fg += f'<circle cx="{cx + 50}" cy="{cy - 44}" r="15" fill="{WHITE}"/><circle cx="{cx + 50}" cy="{cy - 44}" r="11" fill="{NAVY}"/><circle cx="{cx + 54}" cy="{cy - 48}" r="4" fill="{WHITE}"/>'
    fg += '</g>'
    fg += f'<path d="M{cx + R - 2} {cy - 54} L{cx + R + 34} {cy - 43} L{cx + R - 2} {cy - 32} Z" fill="{BEAK}"/>'
    fg = f'<path d="M{x0 + 30} {y0 + 2 * c - 20} L{x0 - 46} {y0 + 2 * c + 40} L{x0 - 30} {y0 + 2 * c + 56} L{x0 + 56} {y0 + 2 * c + 8} Z" fill="#3F7FC4"/>' + fg
    fg += rings((x0 + 58, x0 + c + gap + 58), y0 - 6, 44, 20, BLUE)
    return bg, fg

def c5():
    """Le nid-agenda : la mésange couve dans un nid fait de la tranche des pages, signet qui pend"""
    bg = f'<rect width="512" height="512" fill="{GREEN}"/><circle cx="256" cy="256" r="196" fill="{GREEN2}"/>'
    fg = mesange(262, 262, 1.1, legs=False, tail=False)
    nest = 'M110 296 C130 392, 382 392, 402 296 Z'
    nb = uid('n')
    fg += f'<path d="M318 330 L318 424 L338 408 L358 424 L358 330 Z" fill="#E0A81C"/>'
    fg += f'<clipPath id="{nb}"><path d="{nest}"/></clipPath><path d="{nest}" fill="{CREAM}"/>'
    fg += f'<g clip-path="url(#{nb})" fill="none" stroke="{CREAM2}" stroke-width="7">' + ''.join(f'<path d="M100 {y} C140 {y + 60}, 372 {y + 60}, 412 {y}"/>' for y in (314, 334, 354)) + '</g>'
    fg += f'<path d="M100 288 L412 288 L404 306 C340 318, 172 318, 108 306 Z" fill="{BLUE}"/>'
    return bg, fg

NAMES_UNUSED = None
CONCEPTS = {'1': c1, '2': c2, '3': c3, '4': c4, '5': c5}
NAMES = {'1': "L'aile-page", '2': 'Perchée sur le 1', '3': 'Le jour entouré', '4': 'La grille-oiseau', '5': 'Le nid-agenda'}

if __name__ == '__main__':
    which, out = sys.argv[1], sys.argv[2]
    mode = sys.argv[3] if len(sys.argv) > 3 else 'full'
    bg, fg = CONCEPTS[which]()
    small = f'<g transform="translate(256 256) scale({SAFE}) translate(-256 -256)">{fg}</g>'
    body = {'full': bg + fg, 'fg': small, 'bg': bg, 'mask': bg + small}[mode]
    open(out, 'w', encoding='utf-8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">{body}</svg>')
