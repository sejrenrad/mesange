# Logo Agenda Mésange v4 : même composition (mésange seule, fond vert printemps), rendu illustré.
# Usage : make_logo.py <sortie.svg> [fg:<échelle> | bg | mask:<échelle>]
import sys
out = sys.argv[1]
INK = '#22302A'
HEAD = '<circle cx="334" cy="166" r="94"/>'
BODY = '<ellipse cx="262" cy="280" rx="136" ry="94"/>'

defs = f'''
<defs>
  <radialGradient id="bg" cx="38%" cy="30%" r="85%">
    <stop offset="0" stop-color="#F1F9DD"/><stop offset=".55" stop-color="#C6E39A"/><stop offset="1" stop-color="#8FC164"/>
  </radialGradient>
  <filter id="blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="blur3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>
  <linearGradient id="back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A3BE72"/><stop offset="1" stop-color="#6F9048"/></linearGradient>
  <radialGradient id="belly" cx="62%" cy="38%" r="70%"><stop offset="0" stop-color="#FFE77A"/><stop offset=".6" stop-color="#F6D23A"/><stop offset="1" stop-color="#E1B21F"/></radialGradient>
  <radialGradient id="head" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#F4F6F0"/><stop offset="1" stop-color="#D9E1DA"/></radialGradient>
  <linearGradient id="cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5BA3E6"/><stop offset="1" stop-color="#2F6FB5"/></linearGradient>
  <linearGradient id="wing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5A9DE0"/><stop offset="1" stop-color="#2C64A8"/></linearGradient>
  <linearGradient id="tail" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C8ED2"/><stop offset="1" stop-color="#2A5E9E"/></linearGradient>
  <linearGradient id="leg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8090A6"/><stop offset="1" stop-color="#5C6B80"/></linearGradient>
  <clipPath id="sil">{HEAD}{BODY}</clipPath>
  <clipPath id="headc">{HEAD}</clipPath>
  <clipPath id="wingc"><path d="M140 262 C 186 206, 284 218, 306 284 C 266 342, 180 340, 140 262 Z"/></clipPath>
</defs>'''

background = '''
<rect width="512" height="512" fill="url(#bg)"/>
<circle cx="150" cy="120" r="120" fill="#FFFFFF" opacity=".35" filter="url(#blur8)"/>
<g opacity=".38" filter="url(#blur3)" fill="#6FA34B">
  <path d="M430 70 C 470 70, 500 100, 500 140 C 460 140, 430 110, 430 70 Z"/>
  <path d="M40 360 C 40 320, 70 290, 110 290 C 110 330, 80 360, 40 360 Z"/>
  <path d="M460 360 C 490 340, 520 350, 530 380 C 500 400, 470 390, 460 360 Z"/>
</g>
<circle cx="420" cy="420" r="26" fill="#FFFFFF" opacity=".18" filter="url(#blur3)"/>
<circle cx="80" cy="190" r="16" fill="#FFFFFF" opacity=".22" filter="url(#blur3)"/>'''

bird = f'''
<!-- ombre douce -->
<ellipse cx="270" cy="420" rx="128" ry="16" fill="#2F4A1E" opacity=".28" filter="url(#blur8)"/>
<!-- pattes -->
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M236 340 L 230 404 M 296 344 L 300 404" stroke="{INK}" stroke-width="17"/>
  <path d="M236 340 L 230 404 M 296 344 L 300 404" stroke="url(#leg)" stroke-width="9"/>
  <path d="M208 412 Q 230 394 254 412 M 276 412 Q 300 394 324 412" stroke="{INK}" stroke-width="15"/>
  <path d="M208 412 Q 230 394 254 412 M 276 412 Q 300 394 324 412" stroke="url(#leg)" stroke-width="7"/>
</g>
<!-- queue : plumes séparées -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round">
  <path d="M164 300 L 58 336 Q 42 344 52 360 L 176 334 Z" fill="url(#tail)"/>
  <path d="M168 316 L 70 366 Q 58 380 76 384 L 180 342 Z" fill="#2E66A6"/>
</g>
<path d="M150 312 L 70 344" stroke="#9CC6F0" stroke-width="3" stroke-linecap="round" opacity=".6"/>
<!-- silhouette : contour fin tracé dessous -->
<g fill="{INK}" stroke="{INK}" stroke-width="13">{HEAD}{BODY}</g>
<g clip-path="url(#sil)">
  <rect x="100" y="60" width="380" height="340" fill="url(#back)"/>
  <!-- ventre et gorge jaunes -->
  <path d="M236 190 C 240 236, 284 264, 334 266 C 376 266, 406 250, 424 214 L 480 250 L 480 400 L 190 400 C 192 338, 210 278, 236 190 Z" fill="url(#belly)"/>
  <g stroke="#C9971A" stroke-width="2.4" stroke-linecap="round" opacity=".45" fill="none">
    <path d="M300 300 q 6 6 12 0 M330 318 q 6 6 12 0 M296 336 q 6 6 12 0 M346 346 q 6 6 12 0 M318 352 q 6 6 12 0"/>
  </g>
  <!-- tête -->
  <g clip-path="url(#headc)">
    <path d="M236 190 C 240 236, 284 264, 334 266 C 376 266, 406 250, 424 214 L 440 60 L 230 60 Z" fill="url(#head)"/>
    <rect x="230" y="60" width="220" height="84" fill="url(#cap)"/>
    <ellipse cx="300" cy="96" rx="44" ry="16" fill="#FFFFFF" opacity=".28" filter="url(#soft)"/>
    <path d="M232 176 L 300 174 L 364 168 L 432 174 L 432 191 L 364 188 L 300 194 L 232 200 Z" fill="#1F2B4D"/>
  </g>
  <path d="M236 184 C 240 234, 284 264, 334 266 C 376 266, 406 250, 424 214" fill="none" stroke="#1F2B4D" stroke-width="14" stroke-linecap="round"/>
  <!-- ombre sous la tête, sur le corps -->
  <ellipse cx="300" cy="270" rx="90" ry="14" fill="#7A5F10" opacity=".12" filter="url(#soft)"/>
</g>
<!-- aile : couvertures en rangées -->
<path d="M140 262 C 186 206, 284 218, 306 284 C 266 342, 180 340, 140 262 Z" fill="url(#wing)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>
<g clip-path="url(#wingc)" fill="none" stroke-linecap="round">
  <path d="M176 284 C 206 270, 242 272, 270 290" stroke="#F7F9F4" stroke-width="11"/>
  <path d="M160 300 q 14 12 28 2 q 14 12 28 2 q 14 12 28 2 q 14 12 28 2 q 10 8 22 0" stroke="#1F4F88" stroke-width="4" opacity=".65"/>
  <path d="M168 320 q 14 12 28 2 q 14 12 28 2 q 14 12 28 2 q 12 9 22 0" stroke="#1F4F88" stroke-width="4" opacity=".5"/>
  <path d="M178 240 C 220 226, 262 236, 290 262" stroke="#9CC9F2" stroke-width="5" opacity=".55"/>
</g>
<!-- œil -->
<circle cx="372" cy="176" r="19" fill="#0E1210" stroke="#FFFFFF" stroke-width="3.5"/>
<circle cx="379" cy="169" r="6.5" fill="#FFFFFF"/>
<circle cx="366" cy="184" r="2.6" fill="#FFFFFF" opacity=".7"/>
<!-- bec -->
<path d="M426 182 C 442 186, 456 191, 466 196 C 456 202, 442 207, 426 210 Z" fill="#3A4048" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M430 188 L 458 195" stroke="#8A939C" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
'''
# modes : (rien) icône complète · fg:<échelle> oiseau seul · bg fond seul · mask:<échelle> fond + oiseau réduit
mode = sys.argv[2] if len(sys.argv) > 2 else ''
head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">' + defs
scaled = lambda k: f'<g transform="translate(256 256) scale({k}) translate(-256 -256)"><g transform="translate(0 4)">{bird}</g></g>'
if mode.startswith('fg:'): svg = head + scaled(float(mode[3:])) + '</svg>'
elif mode == 'bg': svg = head + background + '</svg>'
elif mode.startswith('mask:'): svg = head + background + scaled(float(mode[5:])) + '</svg>'
else: svg = head + background + f'<g transform="translate(0 4)">{bird}</g></svg>'
open(out, 'w').write(svg)
