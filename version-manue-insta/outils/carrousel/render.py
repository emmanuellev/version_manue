"""Génère les slides PNG d'un carrousel @version_manue à partir d'un fichier JSON.

Utilisation :
    python outils/carrousel/render.py contenus/2026-12-14-mon-sujet/carrousel.json

Format du JSON : voir outils/carrousel/exemple.json
Prérequis (une seule fois) :
    pip install playwright
    python -m playwright install chromium
"""

import html
import json
import sys
from pathlib import Path

LARGEUR, HAUTEUR = 1080, 1350

COULEURS = {
    "fond": "#F2EDE4",
    "texte": "#1E1A17",
    "doux": "#5E5650",
    "accent": "#C8643B",
}

SOLEIL = (
    '<svg class="soleil" width="56" height="56" viewBox="0 0 24 24" fill="none" '
    'stroke="{accent}" stroke-width="1.2" stroke-linecap="round" aria-hidden="true">'
    '<circle cx="12" cy="12" r="4"/>'
    '<path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8'
    'M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>'
)

GABARIT = """<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500;1,600&display=swap" rel="stylesheet">
<style>
  html, body {{ margin: 0; }}
  .slide {{ width: {w}px; height: {h}px; position: relative; overflow: hidden;
           background: {fond}; color: {texte};
           font-family: 'Cormorant Garamond', Georgia, serif; font-style: italic; }}
  .grain {{ position: absolute; inset: 0; }}
  .numero {{ position: absolute; top: 56px; right: 64px; margin: 0; font-size: 30px;
            font-weight: 500; color: {doux}; }}
  .centre {{ position: absolute; inset: 0; display: flex; flex-direction: column;
            align-items: center; justify-content: center; gap: 44px;
            padding: 0 130px; box-sizing: border-box; }}
  h1 {{ margin: 0; font-size: {taille}px; font-weight: 500; line-height: 1.22;
       text-align: center; }}
  .mot {{ color: {accent}; }}
  .sous {{ margin: 0; font-size: 40px; font-weight: 500; line-height: 1.3;
          text-align: center; color: #3A332E; }}
  .pseudo {{ position: absolute; left: 0; right: 0; bottom: 72px; margin: 0;
            text-align: center; font-size: 32px; font-weight: 500; color: {accent}; }}
</style></head>
<body><div class="slide">
  <svg class="grain" width="{w}" height="{h}" aria-hidden="true">
    <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/></filter>
    <rect width="{w}" height="{h}" filter="url(#g)" opacity="0.16"/>
  </svg>
  <p class="numero">{numero}</p>
  <div class="centre">{soleil}<h1>{texte_html}</h1>{sous_html}</div>
  <p class="pseudo">{pseudo}</p>
</div></body></html>"""


def taille_police(texte: str) -> int:
    n = len(texte)
    if n <= 90:
        return 70
    if n <= 130:
        return 62
    return 56


def texte_en_html(texte: str, mot_cle: str | None) -> str:
    lignes = [html.escape(l) for l in texte.split("\n")]
    rendu = "<br>".join(lignes)
    if mot_cle:
        cle = html.escape(mot_cle)
        if cle in rendu:
            rendu = rendu.replace(cle, f'<span class="mot">{cle}</span>', 1)
        else:
            print(f"  ! mot-clé « {mot_cle} » introuvable dans : {texte[:50]}…")
    return rendu


def construire_html(slide: dict, numero: str, pseudo: str) -> str:
    texte = slide["texte"]
    sous = slide.get("sous_texte")
    return GABARIT.format(
        w=LARGEUR,
        h=HAUTEUR,
        taille=taille_police(texte),
        numero=numero,
        soleil=SOLEIL.format(accent=COULEURS["accent"]) if slide.get("soleil") else "",
        texte_html=texte_en_html(texte, slide.get("mot_cle")),
        sous_html=f'<p class="sous">{html.escape(sous)}</p>' if sous else "",
        pseudo=html.escape(pseudo),
        **COULEURS,
    )


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("Utilisation : python outils/carrousel/render.py chemin/vers/carrousel.json")

    chemin = Path(sys.argv[1]).resolve()
    donnees = json.loads(chemin.read_text(encoding="utf-8"))
    slides = donnees["slides"]
    pseudo = donnees.get("pseudo", "@version_manue")
    numeroter = donnees.get("numeroter", True)
    total = len(slides)

    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        navigateur = p.chromium.launch()
        page = navigateur.new_page(viewport={"width": LARGEUR, "height": HAUTEUR})
        for i, slide in enumerate(slides, start=1):
            numero = f"{i}/{total}" if numeroter and total > 1 else ""
            page.set_content(construire_html(slide, numero, pseudo), wait_until="networkidle")
            page.evaluate("document.fonts.ready")
            sortie = chemin.parent / f"slide-{i:02d}.png"
            page.screenshot(path=str(sortie), clip={"x": 0, "y": 0, "width": LARGEUR, "height": HAUTEUR})
            # Vérifie que le texte ne déborde pas de la zone centrale
            deborde = page.evaluate(
                "(() => { const els = [...document.querySelector('.centre').children];"
                " const haut = Math.min(...els.map(e => e.getBoundingClientRect().top));"
                " const bas = Math.max(...els.map(e => e.getBoundingClientRect().bottom));"
                " return (bas - haut) > %d; })()"
                % (HAUTEUR - 320)
            )
            alerte = "  ! texte trop long, raccourcis-le" if deborde else ""
            print(f"slide {i}/{total} -> {sortie.name}{alerte}")
        navigateur.close()


if __name__ == "__main__":
    main()
