#!/usr/bin/env python3
"""Écran d'alarmes animé, synchronisé sur la voix.

Usage : python3 alarmes.py script.json fond.jpg audio.wav sortie.mp4
script.json : {"alarmes": [[t, "6:02", "Biberon"], ...],
               "ouvrir": t, "heure_nouvelle": "21:30", "taper": [t, "Moi"], "fermer": t}
"""
import json, os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

FPS = 15
HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;background:#000;font-family:Inter,sans-serif}
#bg{position:absolute;inset:-60px;background:url('FOND') center/cover;filter:blur(28px) brightness(.7)}
.ph{position:absolute;left:110px;top:330px;width:860px;height:1420px;border-radius:90px;background:#1d1720;padding:22px;box-shadow:0 30px 80px #0008}
.sc{position:relative;width:100%;height:100%;border-radius:70px;background:#f6efe4;overflow:hidden;padding:50px 46px}
h2{font:800 66px Inter;color:#2a1d3a;margin:10px 0 26px}
.a{display:flex;align-items:center;justify-content:space-between;padding:20px 8px;border-bottom:2px solid #e6dccd;opacity:0;transform:translateY(20px);transition:none}
.a.on{opacity:1;transform:none}
.a b{display:block;font:300 92px/1 Inter;color:#2a1d3a;letter-spacing:-2px}
.a span{font:600 36px Inter;color:#8a7c6c}
.tg{width:120px;height:66px;border-radius:33px;background:#d9774b;position:relative}
.tg::after{content:'';position:absolute;right:7px;top:7px;width:52px;height:52px;border-radius:50%;background:#fff}
.pn{position:absolute;left:0;right:0;bottom:0;height:78%;background:#fffaf2;border-radius:60px 60px 0 0;box-shadow:0 -10px 40px #0003;padding:50px 50px;transform:translateY(105%)}
.pn h3{font:800 50px Inter;color:#2a1d3a;text-align:center}
.pn .hr{font:300 170px/1 Inter;text-align:center;color:#2a1d3a;margin:50px 0}
.pn label{font:600 36px Inter;color:#8a7c6c}
.pn .ip{margin-top:14px;min-height:110px;border-radius:30px;border:3px solid #d9774b;padding:22px 30px;font:600 58px Inter;color:#2a1d3a}
.cur{display:inline-block;width:5px;height:60px;background:#d9774b;vertical-align:middle;margin-left:4px}
.bt{display:flex;justify-content:space-between;margin-top:60px;font:700 44px Inter}
.bt .x{color:#8a7c6c}.bt .ok{color:#d9774b}
</style></head><body><div id="bg"></div><div class="ph"><div class="sc">
<h2>Alarmes</h2><div id="ls"></div>
<div class="pn" id="pn"><h3>Nouvelle alarme</h3><div class="hr" id="hn"></div><label>Nom de l'alarme</label><div class="ip" id="ip"></div>
<div class="bt"><span class="x">Annuler</span><span class="ok">Enregistrer</span></div></div>
</div></div>
<script>
const S=SCRIPT;
document.getElementById('ls').innerHTML=S.alarmes.map(a=>'<div class="a"><div><b>'+a[1]+'</b><span>'+a[2]+'</span></div><div class="tg"></div></div>').join('');
document.getElementById('hn').textContent=S.heure_nouvelle;
function ease(x){x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)}
function render(t){
 const els=document.querySelectorAll('.a');
 S.alarmes.forEach((a,i)=>{const k=ease((t-a[0])/0.35);els[i].style.opacity=k;els[i].style.transform='translateY('+(20*(1-k))+'px)'});
 let y=105;
 if(t>=S.ouvrir) y=105*(1-ease((t-S.ouvrir)/0.45));
 if(t>=S.fermer) y=105*ease((t-S.fermer)/0.45);
 document.getElementById('pn').style.transform='translateY('+y+'%)';
 const [tt,txt]=S.taper;let n=t<tt?0:Math.min(txt.length,Math.floor((t-tt)*6)+1);
 const blink=Math.floor(t*2.5)%2==0;
 document.getElementById('ip').innerHTML=txt.slice(0,n)+(blink?'<span class="cur"></span>':'');
}
</script></body></html>"""


def main(scriptf, fond, audio, sortie):
    sc = json.load(open(scriptf))
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                                       "csv=p=0", audio]).decode())
    tmp = tempfile.mkdtemp(); hp = os.path.join(tmp, "a.html")
    open(hp, "w", encoding="utf-8").write(HTML.replace("FOND", "file://" + os.path.abspath(fond))
                                          .replace("SCRIPT", json.dumps(sc, ensure_ascii=False)))
    with sync_playwright() as p:
        exe = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"
        b = p.chromium.launch(executable_path=exe) if os.path.exists(exe) else p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1920}); pg.goto("file://" + hp)
        for i in range(int(d * FPS) + 1):
            pg.evaluate("t=>render(t)", i / FPS)
            pg.screenshot(path=os.path.join(tmp, f"f{i:05d}.png"))
        b.close()
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(FPS), "-i", os.path.join(tmp, "f%05d.png"),
                    "-i", audio, "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "18", "-c:a", "aac",
                    "-ar", "44100", "-ac", "1", "-shortest", sortie], check=True)
    print(sortie)


if __name__ == "__main__":
    main(*sys.argv[1:5])
