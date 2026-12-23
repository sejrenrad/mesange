#!/usr/bin/env python3
"""Débruitage des chants : passe-bande par espèce + afftdn calibré sur le passage le plus calme.
Usage (depuis sounds/) : python3 clean/debruitage.py . clean"""
import math, re, subprocess, sys
from pathlib import Path

# espèce : (passe-haut Hz, passe-bas Hz ou None, réduction dB)
BANDS = {
    "accenteur": (2500, None, 24), "bergeronnette": (1800, None, 20),
    "bouvreuil": (1600, 6000, 32), "charbonniere": (2500, None, 22),
    "chardonneret": (2500, None, 42), "cheveche": (800, 6000, 24),
    "effraie": (1000, None, 20), "geai": (700, None, 18),
    "grand-duc": (150, 850, 24), "hulotte": (400, 4000, 18),
    "huppe": (350, 1200, 32), "longue-queue": (2500, None, 24),
    "loriot": (1000, None, 22), "martin-pecheur": (2500, None, 38),
    "merle": (1200, None, 18), "mesange-bleue": (3000, None, 24),
    "moineau": (2000, None, 22), "petit-duc": (900, 2500, 24),
    "pic-epeiche": (300, None, 16), "pinson": (1800, None, 24),
    "roitelet": (4000, None, 24), "rouge-gorge": (1800, None, 20),
    "rougequeue": (1800, None, 22), "sittelle": (1800, None, 36),
    "tengmalm": (400, 1000, 24), "troglodyte": (2500, None, 24),
    "verdier": (2800, 5000, 42),
}
WIN = 0.4  # fenêtre de mesure du bruit (s)
NF_OFFSET = 7  # plancher afftdn = bruit mesuré + NF_OFFSET dB


def run(args):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *args],
                          capture_output=True, text=True, check=True).stderr


def band(hp, lp):
    f = [f"highpass=f={hp}:poles=2"] * 3  # ~36 dB/octave
    if lp:
        f += [f"lowpass=f={lp}:poles=2"] * 3
    return ",".join(f)


def noise_floor(src, flt):
    """Niveau RMS (dB) de la fenêtre de WIN s la plus calme, après filtrage."""
    out = run(["-i", str(src), "-af",
               f"{flt},asetnsamples=n=1600,astats=metadata=1:reset=1,"
               "ametadata=print:key=lavfi.astats.Overall.RMS_level", "-f", "null", "-"])
    rms = [float(v) if v not in ("-inf", "inf") else -200.0
           for v in re.findall(r"RMS_level=(\S+)", out)]
    step = 1600 / 32000
    n = max(1, int(WIN / step))
    edge = int(0.5 / step)  # évite les fondus d'entrée/sortie
    p = min(sum(10 ** (r / 10) for r in rms[i:i + n]) / n
            for i in range(edge, len(rms) - n + 1 - edge))
    return 10 * math.log10(max(p, 1e-20))


def peak(src):
    out = run(["-i", str(src), "-af", "volumedetect", "-f", "null", "-"])
    return float(re.search(r"max_volume: (\S+) dB", out).group(1))


def main(src_dir, out_dir):
    out_dir.mkdir(exist_ok=True)
    for name, (hp, lp, nr) in BANDS.items():
        src, dst = src_dir / f"{name}.mp3", out_dir / f"{name}.mp3"
        flt = band(hp, lp)
        floor = noise_floor(src, flt)
        nf = min(-20, max(-80, floor + NF_OFFSET))
        tmp = out_dir / f".{name}.wav"
        run(["-y", "-i", str(src), "-af", f"{flt},afftdn=nr={nr}:nf={nf:.1f}:gs=6", str(tmp)])
        gain = peak(src) - peak(tmp)
        run(["-y", "-i", str(tmp), "-af", f"volume={gain}dB",
             "-ac", "1", "-ar", "32000", "-c:a", "libmp3lame", "-b:a", "64k", str(dst)])
        tmp.unlink()
        print(f"{name:15s} bruit {floor:6.1f} dB  bande {hp}-{lp or '∞'} Hz  nr={nr}  gain {gain:+.1f} dB")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
