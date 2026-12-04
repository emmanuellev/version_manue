#!/usr/bin/env python3
"""Pages de carnet manuscrites animées, synchronisées sur la voix.

Usage : python3 carnet.py script.json fond.jpg audio.wav sortie.mp4 polices_dir
script.json : {"pages": [{"de": 0, "titre": "...", "lignes": [[t, "texte", "elle"|"lui", "note"?], ...],
                          "gros": [t, "23"]?}, ...]}
Chaque ligne s'écrit à partir de t (secondes, relatif à l'audio), à environ 14 lettres par seconde.
"""
import json, os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

FPS = 15

HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Elle;src:url('ELLE')}
@font-face{font-family:Lui;src:url('LUI')}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;background:#000}
#bg{position:absolute;inset:-60px;background:url('FOND') center/cover;filter:blur(26px) brightness(.75)}
.pg{position:absolute;left:90px;top:300px;width:900px;height:1320px;background:#fbf6ea;border-radius:10px;
box-shadow:0 30px 70px #0007;background-image:repeating-linear-gradient(#fbf6ea 0 110px,#c9d6e3 110px 112px);background-position:0 170px;padding:40px 40px 0 125px}
.pg::before{content:'';position:absolute;left:100px;top:0;bottom:0;width:3px;background:#e7a3a0}
h1{font:700 112px/1 Elle;color:#2a1d3a;height:150px;display:flex;align-items:center}
.l{font:400 96px/112px Elle;color:#2a1d3a;white-space:nowrap;overflow:hidden;height:112px}
.l.lui{font:400 56px/112px Lui;color:#2b5d9c}
.l span{display:inline-block;overflow:hidden;vertical-align:top;white-space:nowrap}
.l.wrap{white-space:normal;height:auto}
.n{font:400 60px Elle;color:#b5603d;margin-left:22px}
.gros{position:absolute;right:40px;top:560px;font:700 150px/1 Elle;color:#c0392b;border:8px solid #c0392b;border-radius:50%;width:230px;height:230px;display:grid;place-items:center;transform:rotate(-10deg)}
</style></head><body><div id="bg"></div><div class="pg" id="pg"></div>
<script>
const S=SCRIPT;const CPS=14;
function esc(s){return s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}
function render(t){
 let p=S.pages[0];for(const q of S.pages) if(t>=q.de) p=q;
 let h='<h1>'+esc(p.titre||'')+'</h1>';
 for(const [t0,txt,qui,note] of p.lignes){
   if(t<t0){h+='<div class="l"></div>';continue}
   const n=Math.min(txt.length,Math.floor((t-t0)*CPS)+1);
   let nt='';if(note&&t>=note[0]){const k=Math.min(note[1].length,Math.floor((t-note[0])*CPS)+1);nt='<span class="n">'+esc(note[1].slice(0,k))+'</span>'}
   h+='<div class="l '+(qui||'')+'">'+esc(txt.slice(0,n))+nt+'</div>';
 }
 if(p.gros&&t>=p.gros[0]) h+='<div class="gros">'+esc(p.gros[1])+'</div>';
 document.getElementById('pg').innerHTML=h;
}
</script></body></html>"""


def trouver(racine, nom):
    for d, _, fs in os.walk(racine):
        if nom in fs:
            return os.path.join(d, nom)
    raise FileNotFoundError(nom)


def main(scriptf, fond, audio, sortie, fonts):
    sc = json.load(open(scriptf))
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                                       "csv=p=0", audio]).decode())
    tmp = tempfile.mkdtemp()
    html = (HTML.replace("FOND", "file://" + os.path.abspath(fond))
            .replace("ELLE", "file://" + trouver(fonts, "caveat-latin-700-normal.woff2"))
            .replace("LUI", "file://" + trouver(fonts, "homemade-apple-latin-400-normal.woff2"))
            .replace("SCRIPT", json.dumps(sc, ensure_ascii=False)))
    hp = os.path.join(tmp, "c.html"); open(hp, "w", encoding="utf-8").write(html)
    with sync_playwright() as p:
        exe = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"
        b = p.chromium.launch(executable_path=exe) if os.path.exists(exe) else p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.goto("file://" + hp); pg.wait_for_timeout(500)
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
