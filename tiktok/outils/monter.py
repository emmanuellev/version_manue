#!/usr/bin/env python3
"""Monte une vidéo « Si mes objets parlaient » au format TikTok (1080x1920).

Usage : python3 monter.py video_brute.mp4 voix.srt "Accroche" sortie.mp4 ["Chute écrite à la fin"]
- recadre en 9:16, ajoute l'accroche en haut pendant 2,5 s,
- sous-titres façon TikTok (3 à 5 mots à la fois),
- écran de fin de 3 s : « Et toi… qu'est-ce que tes objets diraient de toi ? »
"""
import re, subprocess, sys, json, os, tempfile

FIN = "Et toi… qu'est-ce que tes objets diraient de toi ?"
COMPTE = "@simesobjetsparlaient"


def t2s(t):
    h, m, s = t.replace(",", ".").split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def s2ass(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def lire_srt(path):
    blocs = re.split(r"\n\s*\n", open(path, encoding="utf-8").read().strip())
    out = []
    for b in blocs:
        lignes = b.strip().splitlines()
        if len(lignes) < 3:
            continue
        a, z = [t2s(x.strip()) for x in lignes[1].split("-->")]
        out.append((a, z, " ".join(lignes[2:])))
    return out


def decouper(cues, max_mots=4):
    """Coupe chaque phrase en petits morceaux, temps réparti selon la longueur."""
    res = []
    for a, z, txt in cues:
        mots = txt.replace("...", "…").split()
        groupes, cur = [], []
        for m in mots:
            cur.append(m)
            if len(cur) >= max_mots or m.endswith((",", ".", "…", "?", "!")):
                groupes.append(" ".join(cur)); cur = []
        if cur:
            groupes.append(" ".join(cur))
        total = sum(len(g) for g in groupes) or 1
        t = a
        for g in groupes:
            d = (z - a) * len(g) / total
            res.append((t, t + d, g)); t += d
    return res


def duree(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "json", path], capture_output=True, text=True)
    return float(json.loads(r.stdout)["format"]["duration"])


def main(video, srt, accroche, sortie, chute=""):
    D = duree(video)
    Dv = float(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                        "stream=duration", "-of", "csv=p=0", video]).decode().strip() or D)
    Dv = min(D, Dv)  # dernière image réelle : sert à l'écran de fin
    SOUS_MV = 1920 - int(os.environ.get("SOUS_Y", "900"))  # hauteur des sous-titres
    F = 4.2 if chute else 3.2  # durée de l'écran de fin
    morceaux = decouper(lire_srt(srt))
    ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sous,Inter ExtraBold,74,&H00FFFFFF,&H00FFFFFF,&H00302040,&H80000000,-1,0,0,0,100,100,0,0,1,7,2,2,90,140,{SOUS_MV},1
Style: Accroche,Inter ExtraBold,72,&H00302040,&H00302040,&H00E6F3FF,&H00E6F3FF,-1,0,0,0,100,100,0,0,3,26,0,8,80,80,250,1
Style: Fin,Inter ExtraBold,78,&H00FFFFFF,&H00FFFFFF,&H00302040,&H00000000,-1,0,0,0,100,100,0,0,1,6,0,5,110,110,0,1
Style: Chute,Inter ExtraBold,104,&H00FFFFFF,&H00FFFFFF,&H00302040,&H00000000,-1,0,0,0,100,100,0,0,1,7,0,5,90,90,0,1
Style: Compte,Inter SemiBold,48,&H00E6F3FF,&H00E6F3FF,&H00302040,&H00000000,0,0,0,0,100,100,0,0,1,4,0,2,80,80,520,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 1,{s2ass(0)},{s2ass(2.6)},Accroche,,0,0,0,,{{\\fad(0,250)}}{accroche}
"""
    for a, z, g in morceaux:
        ass += f"Dialogue: 0,{s2ass(a)},{s2ass(min(z, D))},Sous,,0,0,0,,{g}\n"
    t0 = D + 0.2
    fin_pos = "\\pos(540,1120)" if chute else "\\pos(540,1060)"
    if chute:
        ass += f"Dialogue: 2,{s2ass(t0)},{s2ass(D + F)},Chute,,0,0,0,,{{\\pos(540,700)\\fad(250,0)}}{chute}\n"
        t0 = D + 1.4
    ass += f"Dialogue: 2,{s2ass(t0)},{s2ass(D + F)},Fin,,0,0,0,,{{{fin_pos}\\fad(300,0)}}{FIN}\n"
    ass += f"Dialogue: 2,{s2ass(t0 + 0.4)},{s2ass(D + F)},Compte,,0,0,0,,{{\\fad(300,0)}}{COMPTE}\n"

    tmp = tempfile.mkdtemp()
    ass_path = os.path.join(tmp, "s.ass")
    open(ass_path, "w", encoding="utf-8").write(ass)
    base = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1"
    # écran de fin : dernière image floutée et assombrie pendant 3,2 s
    fc = (f"[0:v]{base},split[a][b];"
          f"[b]trim=start={max(Dv-0.1,0)},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={F},"
          f"trim=duration={F},boxblur=24:2,eq=brightness=-0.18,setpts=PTS-STARTPTS[end];"
          f"[a]tpad=stop_mode=clone:stop_duration=1,trim=duration={D},setpts=PTS-STARTPTS[main];"
          f"[main][end]concat=n=2:v=1:a=0,ass={ass_path}[v];"
          f"[0:a]apad=pad_dur={F}[au]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-filter_complex", fc,
                    "-map", "[v]", "-map", "[au]", "-t", str(D + F),
                    "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
                    "-r", "30", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", sortie],
                   check=True)
    print(sortie, round(D + F, 1), "s")


if __name__ == "__main__":
    main(*sys.argv[1:6])
