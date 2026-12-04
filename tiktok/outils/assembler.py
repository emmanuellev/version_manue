#!/usr/bin/env python3
"""Assemble une vidéo longue : passages où l'objet parle (animés) + scènes au milieu.

Usage : python3 assembler.py plan.json sortie.mp4
plan.json :
{"id": "01-telephone", "accroche": "...", "chute": "", "sous_y": 520,
 "segments": [
   {"anim": "A_anim.mp4", "image": "img.jpg", "texte": "Je suis son téléphone. Je vois tout.", "zoom": [1.5, 0.55, 0.69]},
   {"video": "milieu.mp4", "sous": [[t0, t1, "texte"], ...]},
   {"anim": "F_anim.mp4", "image": "img.jpg", "texte": "..."}]}
"""
import json, os, re, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fabriquer import retoucher, duree

ICI = os.path.dirname(os.path.abspath(__file__))


def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}".replace(".", ",")


def phrases(texte, d):
    ps = [p.strip() for p in re.split(r"(?<=[.!?…])\s+", texte) if p.strip()]
    tot = sum(len(p) for p in ps); t = 0.0; out = []
    for p in ps:
        dd = d * len(p) / tot; out.append([t, t + dd, p]); t += dd
    return out


def main(planf, sortie):
    plan = json.load(open(planf)); base = os.path.dirname(os.path.abspath(planf))
    tmp = tempfile.mkdtemp(); parts, cues, t = [], [], 0.0
    for i, s in enumerate(plan["segments"]):
        if "anim" in s:
            w = os.path.join(tmp, f"r{i}"); os.makedirs(w)
            v = retoucher({"id": plan["id"], "image": os.path.join(base, s["image"]), "bandes": s.get("bandes", []), "zone_visage": s.get("zone_visage")},
                          os.path.join(base, s["anim"]), w)
            d = duree(v); loc = [] if s.get("sans_sous") else (s["sous"] if "sous" in s else phrases(s["texte"], d))
        else:
            v = os.path.join(base, s["video"]); d = duree(v); loc = s.get("sous", [])
        n = os.path.join(tmp, f"n{i}.mp4")
        zf = ""
        if s.get("zoom"):  # [facteur, cx, cy] en fraction de l'image : resserre le cadre sur le visage
            z, cx, cy = s["zoom"]
            zf = (f"crop=iw/{z}:ih/{z}:min(max(iw*{cx}-iw/{z}/2\\,0)\\,iw-iw/{z}):"
                  f"min(max(ih*{cy}-ih/{z}/2\\,0)\\,ih-ih/{z}),")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", v, "-vf", zf +
                        "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30",
                        "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", "44100",
                        "-ac", "1", n], check=True)
        parts.append(n)
        cues += [[t + a, t + b, txt] for a, b, txt in loc]
        t += duree(n)
    lst = os.path.join(tmp, "l.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    full = os.path.join(tmp, "full.mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                    "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "aac", full], check=True)
    srt = os.path.join(tmp, "s.srt")
    open(srt, "w", encoding="utf-8").write("".join(
        f"{k+1}\n{ts(a)} --> {ts(b)}\n{txt}\n\n" for k, (a, b, txt) in enumerate(cues)))
    args = ["python3", os.path.join(ICI, "monter.py"), full, srt, plan["accroche"], sortie]
    if plan.get("chute"):
        args.append(plan["chute"])
    env = dict(os.environ, SOUS_Y=str(plan.get("sous_y", 900)))
    subprocess.run(args, check=True, env=env)


if __name__ == "__main__":
    main(*sys.argv[1:3])
