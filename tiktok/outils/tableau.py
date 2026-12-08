#!/usr/bin/env python3
"""Feuille aimantée sur un objet (frigo, porte…) qui se remplit à la main au rythme de la voix.

Usage : python3 tableau.py script.json fond.jpg audio.wav sortie.mp4 polices_dir
script.json :
{"titre": "Ouvertures du frigo", "sous_titre": "aujourd'hui",
 "compteur": [[t, 4], [t, 9], ...],                       le gros chiffre en haut à droite
 "compteur_label": "merci",                                 optionnel : un mot sous le chiffre
 "lignes": [{"t": 0.3, "heure": "7:00", "qui": "Le grand",
             "notes": [[t, "« Y a rien à manger. »"], [t, "42 produits dedans", "rouge"]]}, ...],
 "tampon": [t, "30 s"]}                                     optionnel : cercle rouge posé sur la dernière ligne
Les temps sont en secondes depuis le début de l'audio ; l'écriture avance d'environ 16 lettres par seconde.
"""
import json, os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carnet import trouver

FPS = 15
HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Main;src:url('ELLE')}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;background:#000}
#bg{position:absolute;inset:-60px;background:url('FOND') center/cover;filter:blur(22px) brightness(.78)}
.f{position:absolute;left:70px;top:330px;width:940px;height:1330px;background:#fffdf6;border-radius:8px;transform:rotate(-1.2deg);
box-shadow:0 26px 60px #0007;padding:54px 56px}
.mg{position:absolute;top:-22px;width:70px;height:70px;border-radius:50%;box-shadow:0 6px 10px #0005}
.mg.a{left:90px;background:radial-gradient(circle at 35% 35%,#ffd36b,#e8a400)}
.mg.b{right:90px;background:radial-gradient(circle at 35% 35%,#ff8a9a,#e8475d)}
h1{font:700 88px/1 Main;color:#2a1d3a;padding-right:230px}
h2{font:400 54px/1 Main;color:#8a7c6c;margin:4px 0 14px}
.cpt{position:absolute;right:52px;top:44px;width:200px;height:200px;border-radius:50%;border:7px solid #2a1d3a;display:grid;place-items:center;font:700 120px/1 Main;color:#2a1d3a;background:#fff}
.r{position:relative;display:grid;grid-template-columns:170px 1fr;gap:14px;padding:10px 0;border-top:3px dashed #e3d9c6}
.h{font:700 68px/1.05 Main;color:#d9774b}
.q{font:700 60px/1.05 Main;color:#2a1d3a}
.n{font:400 54px/1.1 Main;color:#2a1d3a}
.n.rouge{color:#c0392b}
.cl{position:absolute;right:52px;top:250px;width:200px;text-align:center;font:700 46px/1 Main;color:#2a1d3a}
.tp{position:absolute;right:-10px;top:-6px;font:700 84px/1 Main;color:#c0392b;border:8px solid #c0392b;border-radius:50%;width:180px;height:180px;display:grid;place-items:center;transform:rotate(-12deg)}
</style></head><body><div id="bg"></div><div class="f" id="f"></div>
<script>
const S=SCRIPT,CPS=16;
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const ecrit=(txt,t0,t)=>t<t0?'':esc(txt.slice(0,Math.min(txt.length,Math.floor((t-t0)*CPS)+1)));
function render(t){
 let n=0;for(const[a,v]of S.compteur)if(t>=a)n=v;
 let h='<div class="mg a"></div><div class="mg b"></div><h1>'+esc(S.titre)+'</h1><h2>'+esc(S.sous_titre||'')+'</h2><div class="cpt">'+n+'</div>'+(S.compteur_label?'<div class="cl">'+esc(S.compteur_label)+'</div>':'');
 S.lignes.forEach((l,k)=>{
  if(t<l.t)return;
  h+='<div class="r"><div class="h">'+ecrit(l.heure,l.t,t)+'</div><div><div class="q">'+ecrit(l.qui,l.t+0.2,t)+'</div>';
  for(const[a,txt,c]of(l.notes||[]))if(t>=a)h+='<div class="n '+(c||'')+'">'+ecrit(txt,a,t)+'</div>';
  if(k===S.lignes.length-1&&S.tampon&&t>=S.tampon[0])h+='<div class="tp">'+esc(S.tampon[1])+'</div>';
  h+='</div></div>';
 });
 document.getElementById('f').innerHTML=h;
}
</script></body></html>"""


def main(scriptf, fond, audio, sortie, fonts):
    sc = json.load(open(scriptf))
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                                       "csv=p=0", audio]).decode())
    tmp = tempfile.mkdtemp(); hp = os.path.join(tmp, "t.html")
    open(hp, "w", encoding="utf-8").write(
        HTML.replace("FOND", "file://" + os.path.abspath(fond))
            .replace("ELLE", "file://" + trouver(os.path.abspath(fonts), "caveat-latin-700-normal.woff2"))
            .replace("SCRIPT", json.dumps(sc, ensure_ascii=False)))
    with sync_playwright() as p:
        exe = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"
        b = p.chromium.launch(executable_path=exe) if os.path.exists(exe) else p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1920}); pg.goto("file://" + hp); pg.wait_for_timeout(500)
        for i in range(int(d * FPS) + 1):
            pg.evaluate("t=>render(t)", i / FPS)
            pg.screenshot(path=os.path.join(tmp, f"f{i:05d}.png"))
        b.close()
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(FPS), "-i", os.path.join(tmp, "f%05d.png"),
                    "-i", audio, "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "18", "-c:a", "aac",
                    "-ar", "44100", "-ac", "1", "-shortest", sortie], check=True)
    print(sortie)


if __name__ == "__main__":
    main(*sys.argv[1:6])
