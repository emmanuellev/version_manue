#!/usr/bin/env python3
"""Fabrique une vidéo « Si mes objets parlaient » de bout en bout.

Usage : python3 fabriquer.py episode.json dossier_de_travail
episode.json : {"id","image","texte","accroche","chute"(optionnel),"voix"(optionnel)}

Étapes : voix (edge-tts, gratuite) -> animation (fal.ai Kling avatar, payante, lancée UNE fois)
-> retouche des sous-titres parasites ajoutés par Kling -> montage (monter.py).
Si raw.mp4 existe déjà dans le dossier, l'animation n'est pas relancée (aucun frais).
"""
import base64, json, os, subprocess, sys, time, urllib.request
import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
KLING = "https://queue.fal.run/fal-ai/kling-video/v1/standard/ai-avatar"
PROMPT = ("The object with a cute cartoon face speaks to camera with clear lip-sync, soft blinks and "
          "expressive eyebrows. The object stays still in place. Static camera, still background, warm "
          "golden light. Clean image with absolutely no text, no captions, no subtitles, no letters.")
MAX_SECONDES = 10.5


def sh(*a, **k):
    return subprocess.run(a, check=True, capture_output=True, text=True, **k).stdout


def duree(p):
    return float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p))


def voix(ep, w):
    mp3, srt = os.path.join(w, "voix.mp3"), os.path.join(w, "voix.srt")
    v = ep.get("voix", "fr-FR-VivienneMultilingualNeural")
    env = dict(os.environ, SSL_CERT_FILE="/root/.ccr/ca-bundle.crt")
    for rate in (-8, -2, 4, 10):
        cmd = ["edge-tts", "--voice", v, f"--rate={rate:+d}%", "--text", ep["texte"],
               "--write-media", mp3, "--write-subtitles", srt]
        px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
        if px:
            cmd[1:1] = ["--proxy", px]
        subprocess.run(cmd, check=True, capture_output=True, env=env)
        if duree(mp3) <= MAX_SECONDES:
            break
    print(ep["id"], "voix", round(duree(mp3), 1), "s")
    return mp3, srt


def animer(ep, mp3, w):
    raw = os.path.join(w, "raw.mp4")
    if os.path.exists(raw):
        print(ep["id"], "animation déjà faite, pas de frais")
        return raw
    b64 = lambda p, m: f"data:{m};base64," + base64.b64encode(open(p, "rb").read()).decode()
    body = json.dumps({"image_url": b64(ep["image"], "image/jpeg"), "audio_url": b64(mp3, "audio/mpeg"),
                       "prompt": PROMPT})
    jp = os.path.join(w, "kling.json"); open(jp, "w").write(body)
    r = json.loads(sh("curl", "-s", "-X", "POST", KLING, "-H", "Content-Type: application/json", "-d", "@" + jp))
    json.dump(r, open(os.path.join(w, "kling_req.json"), "w"))
    u = r["response_url"]
    for _ in range(240):
        s = json.loads(sh("curl", "-s", u + "/status")).get("status")
        if s == "COMPLETED":
            break
        time.sleep(10)
    d = json.loads(sh("curl", "-s", u))
    urllib.request.urlretrieve(d["video"]["url"], raw)
    print(ep["id"], "animation ok")
    return raw


def retoucher(ep, raw, w):
    """Repère la bande de faux sous-titres et la recouvre avec l'image d'origine."""
    fr = os.path.join(w, "f.png")
    W, H = map(int, sh("ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                       "stream=width,height", "-of", "csv=p=0", raw).strip().split(","))
    o = np.asarray(Image.open(ep["image"]).convert("L").resize((W, H))).astype(int)
    D = duree(raw); lignes = {}  # y -> nombre d'images où la ligne ressemble à du texte
    masques = []
    for k in range(6):
        sh("ffmpeg", "-loglevel", "error", "-y", "-ss", str(D * (0.08 + 0.16 * k)), "-i", raw, "-frames:v", "1", fr)
        f = np.asarray(Image.open(fr).convert("L")).astype(int)
        m = np.abs(f - o) > 35
        masques.append(m)
        dens = m.sum(1)
        trans = np.abs(np.diff(m.astype(int), axis=1)).sum(1)  # beaucoup de petites lettres = beaucoup de transitions
        for y in range(int(H * 0.04), H):
            if dens[y] > W * 0.05 and trans[y] >= 14:
                lignes[y] = lignes.get(y, 0) + 1
    ys = sorted(lignes)
    m = np.logical_or.reduce(masques)
    out = os.path.join(w, "clean.mp4")
    runs, cur = [], []
    for y in ys:
        if cur and y - cur[-1] > 4:
            runs.append(cur); cur = []
        cur.append(y)
    if cur:
        runs.append(cur)
    bandes = []
    for r in runs:
        if 10 <= len(r) <= 140:
            y0, y1 = max(r[0] - 10, 0), min(r[-1] + 10, H - 1)
            cols = m[y0:y1].sum(0); xs = [x for x in range(W) if cols[x] > 2]
            zv = ep.get("zone_visage")  # [y0, y1] : ne jamais retoucher le visage
            if zv and y0 < zv[1] and y1 > zv[0]:
                continue
            if xs and (max(xs) - min(xs)) > W * 0.3:
                bandes.append((y0, y1, max(min(xs) - 24, 0), min(max(xs) + 24, W - 1)))
    bandes += [tuple(b) for b in ep.get("bandes", [])]  # bandes repérées à la main
    if not bandes:
        print(ep["id"], "pas de sous-titres parasites")
        sh("cp", raw, out); return out
    chain, lab = "[0:v]", 0
    fc = ""
    for i, (y0, y1, x0, x1) in enumerate(bandes):
        bw, bh = x1 - x0, y1 - y0
        print(ep["id"], f"retouche bande y={y0}-{y1} x={x0}-{x1}")
        fc += (f"[1:v]scale={W}:{H},crop={bw}:{bh}:{x0}:{y0},format=rgba,"
               f"geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*min(1,min(Y,{bh-1}-Y)/8)*min(1,min(X,{bw-1}-X)/16)'[p{i}];"
               f"{chain}[p{i}]overlay={x0}:{y0}:shortest=1[v{i}];")
        chain = f"[v{i}]"
    fc = fc.rstrip(";")
    sh("ffmpeg", "-loglevel", "error", "-y", "-i", raw, "-loop", "1", "-i", ep["image"], "-filter_complex", fc,
       "-map", chain, "-map", "0:a", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "copy", out)
    return out


def main(epf, w):
    ep = json.load(open(epf)); os.makedirs(w, exist_ok=True)
    mp3, srt = voix(ep, w) if not os.path.exists(os.path.join(w, "raw.mp4")) else (
        os.path.join(w, "voix.mp3"), os.path.join(w, "voix.srt"))
    raw = animer(ep, mp3, w)
    clean = retoucher(ep, raw, w)
    final = os.path.join(w, ep["id"] + ".mp4")
    args = ["python3", os.path.join(ICI, "monter.py"), clean, srt, ep["accroche"], final]
    if ep.get("chute"):
        args.append(ep["chute"])
    env = dict(os.environ, SOUS_Y=str(ep.get("sous_y", 900)))
    print(sh(*args, env=env).strip())


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
