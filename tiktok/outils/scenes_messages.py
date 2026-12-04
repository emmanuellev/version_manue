#!/usr/bin/env python3
"""Fabrique la scène « messages » (écran de téléphone) synchronisée avec la voix.

Usage : python3 scenes_messages.py scenario.json fond.jpg dossier_audio sortie.mp4
scenario.json : liste d'étapes. Chaque étape :
  {"audio": "b1", "pause": 0.15, "ecran": {...}}            état fixe pendant la ligne
  {"audio": "e2", "pause": 0.5, "taper": "texte", "ecran": {...}}   tape le texte au rythme de la voix
  {"audio": "e3", "pause": 0.2, "effacer": true, "ecran": {...}}    efface le texte tapé
ecran : {"heure": "7:12", "contact": "Marc", "msgs": [["in"|"out", "texte"], ...], "saisie": ""}
"""
import json, os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:Inter,sans-serif;background:#000}
#bg{position:absolute;inset:-60px;background:url('FOND') center/cover;filter:blur(28px) brightness(.72)}
.ph{position:absolute;left:50px;top:110px;width:980px;height:1720px;border-radius:96px;background:#1d1720;padding:22px;box-shadow:0 30px 80px #0008}
.sc{position:relative;width:100%;height:100%;border-radius:76px;background:#f6efe4;overflow:hidden;display:flex;flex-direction:column}
.sb{display:flex;justify-content:space-between;padding:34px 58px 8px;font:700 40px Inter;color:#2a1d3a}
.hd{display:flex;align-items:center;gap:22px;padding:18px 40px 26px;border-bottom:2px solid #e6dccd}
.av{width:92px;height:92px;border-radius:50%;background:#d9774b;color:#fff;display:grid;place-items:center;font:800 42px Inter}
.nm{font:800 50px Inter;color:#2a1d3a}
.ms{flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:22px;padding:30px 36px}
.dt{align-self:center;font:600 34px Inter;color:#8a7c6c;margin-bottom:10px}
.b{max-width:82%;padding:30px 38px;border-radius:48px;font:600 58px/1.25 Inter}
.in{align-self:flex-start;background:#fff;color:#2a1d3a;border-bottom-left-radius:12px}
.out{align-self:flex-end;background:#d9774b;color:#fff;border-bottom-right-radius:12px}
.cp{display:flex;align-items:center;gap:18px;padding:22px 30px 48px}
.ip{flex:1;min-height:104px;border-radius:52px;background:#fff;border:2px solid #e6dccd;padding:22px 34px;font:500 46px/1.3 Inter;color:#2a1d3a}
.ip.vide{color:#b5a898}
.cur{display:inline-block;width:4px;height:52px;background:#d9774b;vertical-align:middle;margin-left:3px}
.sd{width:104px;height:104px;border-radius:50%;background:#d9774b;opacity:.35}
.sd.on{opacity:1}
.big{position:absolute;top:560px;left:0;right:0;text-align:center;font:800 190px/1 Inter;color:#2a1d3a;letter-spacing:-4px}
.big small{display:block;font:600 40px Inter;color:#8a7c6c;letter-spacing:0;margin-top:14px}
</style></head><body><div id="bg"></div><div class="ph"><div class="sc">
<div class="big" id="big"></div><div class="sb"><span id="h"></span><span>•••</span></div>
<div class="hd"><div class="av" id="av"></div><div class="nm" id="nm"></div></div>
<div class="ms" id="ms"></div>
<div class="cp"><div class="ip" id="ip"></div><div class="sd" id="sd"></div></div>
</div></div>
<script>
function esc(s){return s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}
function show(e){
 document.getElementById('h').textContent=e.heure||'';
 document.getElementById('big').innerHTML=!e.big||(e.msgs&&e.msgs.length)?'':esc(e.heure||'')+(e.sous?'<small>'+esc(e.sous)+'</small>':'');
 document.getElementById('nm').textContent=e.contact||'';
 document.getElementById('av').textContent=(e.contact||'?')[0];
 document.getElementById('ms').innerHTML='<div class="dt">Aujourd\\'hui '+esc(e.heure||'')+'</div>'+(e.msgs||[]).map(m=>'<div class="b '+m[0]+'">'+esc(m[1])+'</div>').join('');
 const ip=document.getElementById('ip'),s=e.saisie||'';
 ip.className='ip'+(s?'':' vide');
 ip.innerHTML=(s?esc(s):'Message')+(e.curseur?'<span class="cur"></span>':'');
 document.getElementById('sd').className='sd'+(s?' on':'');
}
</script></body></html>"""


def duree(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", p]).decode())


def main(scen, fond, adir, sortie):
    etapes = json.load(open(scen))
    tmp = tempfile.mkdtemp()
    html = os.path.join(tmp, "s.html")
    open(html, "w", encoding="utf-8").write(HTML.replace("FOND", "file://" + os.path.abspath(fond)))
    frames, audio = [], []  # frames : (png, durée)
    with sync_playwright() as p:
        exe = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"
        b = p.chromium.launch(executable_path=exe) if os.path.exists(exe) else p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.goto("file://" + html)
        n = [0]

        def shot(etat, d):
            pg.evaluate("e=>show(e)", etat)
            f = os.path.join(tmp, f"f{n[0]:04d}.png"); n[0] += 1
            pg.screenshot(path=f); frames.append((f, d))

        for e in etapes:
            wav = os.path.join(adir, e["audio"] + ".wav")
            d = duree(wav); pause = e.get("pause", 0.15)
            audio.append((wav, pause))
            ec = dict(e["ecran"])
            if "taper" in e:
                txt = e["taper"]; pas = d / len(txt)
                for i in range(1, len(txt) + 1):
                    shot(dict(ec, saisie=txt[:i], curseur=True), pas)
                shot(dict(ec, saisie=txt, curseur=True), pause)
            elif e.get("effacer"):
                txt = ec.get("saisie", ""); k = max(len(txt) // 3, 1)
                tot = d + pause; pas = min(0.035, tot / (k + 1))
                restes = list(range(len(txt), -1, -3))
                for r in restes:
                    shot(dict(ec, saisie=txt[:r], curseur=True), pas)
                shot(dict(ec, saisie="", curseur=True), max(tot - pas * len(restes), 0.04))
            else:
                shot(ec, d + pause)
        b.close()
    lst = os.path.join(tmp, "v.txt")
    with open(lst, "w") as f:
        for fr, d in frames:
            f.write(f"file '{fr}'\nduration {d:.4f}\n")
        f.write(f"file '{frames[-1][0]}'\n")
    alst = os.path.join(tmp, "a.txt")
    with open(alst, "w") as f:
        for i, (w, pause) in enumerate(audio):
            sil = os.path.join(tmp, f"sil{i}.wav")
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i",
                            "anullsrc=r=44100:cl=mono", "-t", str(pause), sil], check=True)
            f.write(f"file '{os.path.abspath(w)}'\nfile '{sil}'\n")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                    "-f", "concat", "-safe", "0", "-i", alst, "-vsync", "cfr", "-r", "30",
                    "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", "44100",
                    "-ac", "1", "-shortest", sortie], check=True)
    print(sortie, round(duree(sortie), 2), "s")


if __name__ == "__main__":
    main(*sys.argv[1:5])
