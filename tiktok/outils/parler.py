#!/usr/bin/env python3
"""Fait parler un objet sans IA vidéo : on échange la bouche selon la voix (synchro exacte, pas de texte parasite).

Usage : python3 parler.py config.json audio.wav sortie.mp4 [debut_dans_whisper]
config.json :
{"base": "m1.jpg",                       image de référence (yeux, nez, décor)
 "bouches": {"ferme": "m0.jpg", "petit": "m1.jpg", "grand": "m2.jpg", "moyen": "m3.jpg"},
 "zone_bouche": [x0, y0, x1, y1],        en pixels de l'image de base
 "cligne": "m4.jpg", "zone_yeux": [x0, y0, x1, y1],
 "zoom": [1.5, 0.55, 0.69],              cadrage serré (facteur, centre x, centre y en fraction)
 "whisper": "whisper.json",              optionnel : choisit « grand » (a, o) ou « moyen » (é, i)
 "yeux": "m4.jpg"}                       optionnel : remplace les yeux de la base pendant tout le passage
"""
import json, os, random, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

FPS = 30
OW, OH = 1080, 1920


def masque(size, box, plume):
    m = Image.new("L", size, 0)
    x0, y0, x1, y1 = box
    m.paste(255, (x0 + plume, y0 + plume, x1 - plume, y1 - plume))
    return m.filter(ImageFilter.GaussianBlur(plume / 2))


def enveloppe(wav):
    a = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", wav, "-ac", "1", "-ar", "24000", "-f", "s16le", "-"],
                       capture_output=True, check=True).stdout
    a = np.frombuffer(a, np.int16).astype(float)
    hop = 24000 // FPS
    e = np.array([np.sqrt((a[i * hop:(i + 1) * hop] ** 2).mean()) for i in range(len(a) // hop + 1)])
    e = np.nan_to_num(e)  # dernière fenêtre parfois vide
    return e / max(np.percentile(e, 95), 1)


def main(cfgf, wav, sortie, debut=0.0):
    cfg = json.load(open(cfgf)); base_dir = os.path.dirname(os.path.abspath(cfgf))
    P = lambda p: os.path.join(base_dir, p)
    base = Image.open(P(cfg["base"])).convert("RGB"); S = base.size
    mb = masque(S, cfg["zone_bouche"], 10)
    my = masque(S, cfg["zone_yeux"], 10)
    clig = Image.open(P(cfg["cligne"])).convert("RGB").resize(S)
    if cfg.get("yeux"):  # regard imposé pour tout le passage (ex. yeux las pour la chute)
        base = Image.composite(Image.open(P(cfg["yeux"])).convert("RGB").resize(S), base, my)
    img = {}
    for nom, f in cfg["bouches"].items():
        b = Image.composite(Image.open(P(f)).convert("RGB").resize(S), base, mb)
        img[(nom, 0)] = b
        img[(nom, 1)] = Image.composite(clig, b, my)

    e = enveloppe(wav); n = len(e)
    mots = []
    if cfg.get("whisper"):
        for c in json.load(open(P(cfg["whisper"])))["chunks"]:
            a, b = c["timestamp"]; mots.append((a - debut, (b or a) - debut, c["text"].lower()))

    def voyelle_ouverte(t):
        for a, b, txt in mots:
            if a - 0.05 <= t <= b + 0.05:
                return any(v in txt for v in ("a", "o", "â", "à"))
        return True

    # forme de bouche par image, avec un léger temps d'avance (la bouche s'ouvre avant le son)
    formes, cur, tenue = [], "ferme", 0
    for i in range(n):
        v = e[min(i + 1, n - 1)]
        if v < 0.10:
            f = "ferme"
        elif v < 0.38:
            f = "petit"
        else:
            f = "grand" if voyelle_ouverte(i / FPS) else "moyen"
        if f != cur and tenue >= 2:  # tenir chaque forme au moins 2 images : pas de clignotement
            cur, tenue = f, 0
        tenue += 1
        formes.append(cur)

    rnd = random.Random(7); clignes = set(); t = rnd.uniform(1.2, 2.2)
    while t < n / FPS:
        k = int(t * FPS); clignes.update({k, k + 1, k + 2}); t += rnd.uniform(2.6, 4.6)

    z0, cx, cy = cfg.get("zoom", [1.0, 0.5, 0.5])
    W, H = S
    proc = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                             "-s", f"{OW}x{OH}", "-r", str(FPS), "-i", "-", "-i", wav, "-c:v", "libx264", "-crf", "17",
                             "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", "44100", "-ac", "1", "-shortest", sortie],
                            stdin=subprocess.PIPE)
    lisse = 0.0
    for i in range(n):
        im = img[(formes[i], 1 if i in clignes else 0)]
        z = z0 * (1 + 0.06 * i / max(n - 1, 1))  # lente avancée vers le visage
        lisse = 0.7 * lisse + 0.3 * e[i]
        cw = W / z; ch = cw * OH / OW
        x0 = min(max(W * cx - cw / 2, 0), W - cw)
        y0 = min(max(H * cy - ch / 2 - 4 * lisse, 0), H - ch)  # petit mouvement quand elle parle
        fr = im.resize((OW, OH), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))
        proc.stdin.write(fr.tobytes())
    proc.stdin.close(); proc.wait()
    print(sortie, round(n / FPS, 2), "s")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]) if len(sys.argv) > 4 else 0.0)
