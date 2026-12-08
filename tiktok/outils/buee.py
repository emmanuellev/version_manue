#!/usr/bin/env python3
"""Miroir embué : des phrases s'écrivent au doigt dans la buée, jour après jour, puis la buée les efface.

Usage : python3 buee.py script.json fond.jpg audio.wav sortie.mp4 polices_dir
script.json :
{"decalage": 7.97,                                  temps de début de l'audio dans la voix complète
 "miroir": [165, 103, 975, 1322],                   ovale du miroir dans l'image 1080x1920
 "jours": [{"t": 8.3, "fin": 16.2, "jour": "Lundi · 6 h 52",
            "lignes": [[14.3, "T'as vu ta tête."], [32.6, "T'es belle, maman.", "petit"], [51.5, "3", "gros"]]}]}
Styles : "petit" (écriture d'enfant), "gros", "barre" (barré au moment où la ligne suivante arrive), "gris".
Les temps sont ceux de la voix complète ; l'écriture avance d'environ 11 lettres par seconde.
"""
import json, os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carnet import trouver

FPS = 15
HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Main;src:url('ELLE')}
@font-face{font-family:Enfant;src:url('ENFANT')}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;background:#000}
#bg{position:absolute;inset:0;background:url('FOND') center/cover}
#m{position:absolute;border-radius:50%;overflow:hidden;backdrop-filter:blur(26px);background:rgba(244,240,234,.62);
display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;padding:120px 90px;text-align:center}
#m::after{content:'';position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 120px rgba(255,255,255,.7);pointer-events:none}
.j{font:700 76px/1 Main;color:rgba(120,104,96,.85);letter-spacing:1px}
.l{font:700 136px/1.05 Main;color:rgba(70,60,58,.78);text-shadow:0 0 6px rgba(255,255,255,.7),0 2px 3px rgba(0,0,0,.12);position:relative}
.l.petit{font:400 76px/1.3 Enfant;color:rgba(70,60,58,.7)}
.l.gros{font-size:320px}
.l.gris{font-size:96px;color:rgba(120,104,96,.6)}
.l.barre::after{content:'';position:absolute;left:-10px;right:-10px;top:52%;height:12px;border-radius:6px;background:rgba(70,60,58,.7);transform:rotate(-8deg)}
.ligne{display:flex;gap:50px;align-items:center}
</style></head><body><div id="bg"></div><div id="m"></div>
<script>
const S=SCRIPT,CPS=11;
const M=document.getElementById('m');const[x0,y0,x1,y1]=S.miroir;
Object.assign(M.style,{left:x0+'px',top:y0+'px',width:(x1-x0)+'px',height:(y1-y0)+'px'});
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const ecrit=(txt,t0,t)=>(txt.slice(0,Math.min(txt.length,Math.floor((t-t0)*CPS)+1)));
function render(tl){
 const t=tl+S.decalage;let h='',op=1;
 for(const d of S.jours){
  if(t<d.t||t>=d.fin)continue;
  op=Math.min(1,(d.fin-t)/0.6,(t-d.t)/0.3+0.2);
  h+='<div class="j">'+ecrit(d.jour,d.t,t)+'</div>';
  const L=d.lignes||[];
  L.forEach((l,k)=>{
   if(t<l[0])return;
   let c=(l[2]||'').split(' ').filter(x=>x!=='barre');
   const barre=(l[2]||'').includes('barre')&&k+1<L.length&&t>=L[k+1][0];
   if(barre)c.push('barre');
   h+='<div class="l '+c.join(' ')+'">'+ecrit(l[1],l[0],t)+'</div>';
  });
 }
 M.innerHTML='<div style="opacity:'+Math.max(0,op)+';display:flex;flex-direction:column;align-items:center;gap:34px">'+h+'</div>';
}
</script></body></html>"""


def main(scriptf, fond, audio, sortie, fonts):
    sc = json.load(open(scriptf))
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                                       "csv=p=0", audio]).decode())
    fonts = os.path.abspath(fonts)
    tmp = tempfile.mkdtemp(); hp = os.path.join(tmp, "t.html")
    open(hp, "w", encoding="utf-8").write(
        HTML.replace("FOND", "file://" + os.path.abspath(fond))
            .replace("ELLE", "file://" + trouver(fonts, "caveat-latin-700-normal.woff2"))
            .replace("ENFANT", "file://" + trouver(fonts, "homemade-apple-latin-400-normal.woff2"))
            .replace("SCRIPT", json.dumps(sc, ensure_ascii=False)))
    with sync_playwright() as p:
        exe = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"
        b = p.chromium.launch(executable_path=exe) if os.path.exists(exe) else p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1920}); pg.goto("file://" + hp); pg.wait_for_timeout(500)
        only = os.environ.get("BUEE_T")
        ts = [float(x) for x in only.split(",")] if only else [i / FPS for i in range(int(d * FPS) + 1)]
        for i, t in enumerate(ts):
            pg.evaluate("t=>render(t)", t)
            pg.screenshot(path=os.path.join(tmp, f"f{i:05d}.png"))
        b.close()
    if only:
        for i in range(len(ts)):
            os.replace(os.path.join(tmp, f"f{i:05d}.png"), f"{sortie}_{i}.png")
        return
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(FPS), "-i", os.path.join(tmp, "f%05d.png"),
                    "-i", audio, "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "18", "-c:a", "aac",
                    "-ar", "44100", "-ac", "1", "-shortest", sortie], check=True)
    print(sortie)


if __name__ == "__main__":
    main(*sys.argv[1:6])
