"""Génère les slides PNG d'un carrousel @version_manue à partir d'un fichier JSON.

Utilisation :
    python outils/carrousel/render.py contenus/2026-12-14-mon-sujet/carrousel.json

Format du JSON : voir outils/carrousel/exemple.json
Prérequis (une seule fois) :
    pip install playwright
    python -m playwright install chromium
"""

import base64
import html
import mimetypes
import json
import sys
from pathlib import Path

LARGEUR, HAUTEUR = 1080, 1350

# Couleurs de la charte (references/charte/charte-version-manue.md)
COULEURS = {
    "texte": "#6C392D",      # chocolat
    "doux": "#7A5A4F",       # taupe
    "jaune_soleil": "#E8B464",
    "vieux_rose": "#955A59",
    "creme": "#F6F3EF",
    "lin": "#EBD9C9",
}

# Fonds possibles (clé "fond" du carrousel ou d'une slide) et couleur des formes douces posées dessus
FONDS = {
    "creme": ("#F6F3EF", "#EEC7C4", "#F5EBB5"),
    "peche": ("#F6D2C4", "#EEC7C4", "#F5EBB5"),
    "rose": ("#EEC7C4", "#F6D2C4", "#E8B464"),
    "sauge": ("#D5E4CF", "#F5EBB5", "#EBD9C9"),
    "lilas": ("#E8CFE6", "#EEC7C4", "#F6F3EF"),
    "beurre": ("#F5EBB5", "#E8B464", "#D5E4CF"),
    "ciel": ("#CFDFE8", "#F6F3EF", "#F5EBB5"),
    "soleil": ("#E8B464", "#F5EBB5", "#EEC7C4"),
}

SOLEIL = (
    '<svg class="soleil" width="56" height="56" viewBox="0 0 24 24" fill="none" '
    'stroke="{couleur}" stroke-width="1.2" stroke-linecap="round" aria-hidden="true">'
    '<circle cx="12" cy="12" r="4"/>'
    '<path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8'
    'M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>'
)

GABARIT = """<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500;1,600&family=Nunito+Sans:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  html, body {{ margin: 0; }}
  .slide {{ width: {w}px; height: {h}px; position: relative; overflow: hidden;
           background: {fond}; color: {texte};
           font-family: 'Cormorant Garamond', Georgia, serif; font-style: italic; }}
  .grain {{ position: absolute; inset: 0; }}
  .blob {{ position: absolute; }}
  .rubrique {{ margin: 0; align-self: center; padding: 12px 30px; border-radius: 40px; background: {vieux_rose};
              color: {creme}; font: 800 24px 'Nunito Sans', sans-serif; letter-spacing: .18em;
              font-style: normal; text-transform: uppercase; }}
  .numero {{ position: absolute; top: 56px; right: 64px; margin: 0; font-size: 30px;
            font-weight: 500; color: {doux}; }}
  .centre {{ position: absolute; inset: 0; display: flex; flex-direction: column;
            align-items: center; justify-content: center; gap: 44px;
            padding: 0 130px; box-sizing: border-box; }}
  h1 {{ margin: 0; font-size: {taille}px; font-weight: 500; line-height: 1.22;
       text-align: center; }}
  .mot {{ background: {surligne}; color: {surligne_texte}; border-radius: 18px;
          padding: 0 .12em; white-space: nowrap; box-decoration-break: clone; -webkit-box-decoration-break: clone; }}
  .sous {{ margin: 0; font-size: 40px; font-weight: 500; line-height: 1.3;
          text-align: center; color: {doux}; }}
  .photo {{ display: block; object-fit: cover; flex: none; }}
  .photo.arche {{ width: 560px; height: 600px; border-radius: 280px 280px 40px 40px;
                 border: 14px solid {creme}; box-sizing: border-box; }}
  .photo.ronde {{ width: 520px; height: 520px; border-radius: 50%; border: 14px solid {creme};
                 box-sizing: border-box; }}
  .photo.detouree {{ width: auto; height: 640px; object-fit: contain;
                    filter: drop-shadow(0 18px 30px rgba(108,57,45,.18)); }}
  .avec-photo {{ gap: 34px; }}
  /* Couverture : photo détourée en plan large, posée en bas sur un blob */
  .couv {{ position: absolute; left: 0; right: 0; top: 150px; display: flex; flex-direction: column;
          align-items: center; gap: 30px; padding: 0 110px; box-sizing: border-box; z-index: 2; }}
  .couv h1 {{ font-size: 78px; line-height: 1.12; }}
  .couv .sous {{ font-size: 38px; }}
  .detour-blob {{ position: absolute; left: 50%; bottom: -170px; width: 760px; height: 760px;
                 transform: translateX(-50%); border-radius: 46% 54% 50% 50% / 55% 45% 55% 45%; }}
  .detour {{ position: absolute; left: 50%; bottom: 0; transform: translateX(-50%);
            max-width: 920px; max-height: 840px; display: block; }}
  .avec-couv .pseudo {{ bottom: 40px; z-index: 3; }}
  .avec-couv .pseudo span {{ background: {creme}; padding: 6px 22px; border-radius: 30px; }}
  /* Slide idée : titre court + 1 à 2 phrases + encadré */
  .idee {{ position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center;
          gap: 40px; padding: 0 120px; box-sizing: border-box; align-items: stretch; }}
  .idee h1 {{ text-align: left; font-size: 88px; line-height: 1.1; }}
  .idee .rubrique {{ align-self: flex-start; }}
  .corps {{ margin: 0; font: 600 38px/1.45 'Nunito Sans', sans-serif; font-style: normal; color: {texte}; }}
  .encadre {{ background: {lin}; border-radius: 36px; padding: 40px 44px 44px; display: flex;
             flex-direction: column; align-items: flex-start; gap: 20px; }}
  .encadre .etiquette {{ margin: 0; padding: 9px 24px; border-radius: 30px; background: {vieux_rose};
                        color: {creme}; font: 800 22px 'Nunito Sans', sans-serif; font-style: normal;
                        letter-spacing: .16em; text-transform: uppercase; }}
  .encadre.essaie .etiquette {{ background: {jaune_soleil}; color: {texte}; }}
  .encadre p.txt {{ margin: 0; font-size: 46px; font-weight: 500; line-height: 1.22; }}
  .pseudo {{ position: absolute; left: 0; right: 0; bottom: 72px; margin: 0;
            text-align: center; font-size: 32px; font-weight: 500; color: {vieux_rose}; }}
</style></head>
<body><div class="slide{classe_slide}">
  <svg class="grain" width="{w}" height="{h}" aria-hidden="true">
    <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/></filter>
    <rect width="{w}" height="{h}" filter="url(#g)" opacity="0.10"/>
  </svg>
  <svg class="blob" width="{w}" height="{h}" aria-hidden="true">
    <path fill="{blob1}" d="M-60 -40 C 220 -90 470 40 430 260 C 395 450 170 470 40 420 C -90 370 -160 10 -60 -40 Z"/>
    <path fill="{blob2}" d="M1150 1010 C 1010 930 800 990 790 1130 C 780 1270 930 1400 1060 1390 C 1190 1380 1260 1080 1150 1010 Z"/>
  </svg>
  <p class="numero">{numero}</p>
  {contenu}
  <p class="pseudo"><span>{pseudo}</span></p>
</div></body></html>"""


def taille_police(texte: str) -> int:
    n = len(texte)
    if n <= 90:
        return 70
    if n <= 130:
        return 62
    return 56


def espaces_insecables(texte: str) -> str:
    """Typographie française : pas de « ? » ou de « » » seul en début de ligne."""
    for a, b in ((" ?", "\u00a0?"), (" !", "\u00a0!"), (" :", "\u00a0:"), (" ;", "\u00a0;"),
                 ("« ", "«\u00a0"), (" »", "\u00a0»")):
        texte = texte.replace(a, b)
    return texte


def texte_en_html(texte: str, mot_cle: str | None) -> str:
    texte = espaces_insecables(texte)
    mot_cle = espaces_insecables(mot_cle) if mot_cle else mot_cle
    lignes = [html.escape(l) for l in texte.split("\n")]
    rendu = "<br>".join(lignes)
    if mot_cle:
        cle = html.escape(mot_cle)
        if cle in rendu:
            rendu = rendu.replace(cle, f'<span class="mot">{cle}</span>', 1)
        else:
            print(f"  ! mot-clé « {mot_cle} » introuvable dans : {texte[:50]}…")
    return rendu


def photo_en_html(slide: dict, dossier: Path | None) -> str:
    """Photo facultative : "photo" (chemin relatif au JSON) et "photo_forme" (arche, ronde ou detouree)."""
    nom = slide.get("photo")
    if not nom:
        return ""
    chemin = Path(nom)
    if dossier and not chemin.is_absolute():
        chemin = dossier / chemin
    if not chemin.exists():
        print(f"  ! photo introuvable : {chemin}")
        return ""
    forme = slide.get("photo_forme", "arche")
    if forme not in ("arche", "ronde", "detouree"):
        forme = "arche"
    type_mime = mimetypes.guess_type(chemin.name)[0] or "image/jpeg"
    donnees = base64.b64encode(chemin.read_bytes()).decode()
    cadrage = html.escape(slide.get("photo_cadrage", "center"))
    return (f'<img class="photo {forme}" style="object-position:{cadrage}" '
            f'src="data:{type_mime};base64,{donnees}" alt="">')


def construire_html(slide: dict, numero: str, pseudo: str, fond_defaut: str = "creme",
                    dossier: Path | None = None) -> str:
    texte = slide["texte"]
    photo_html = photo_en_html(slide, dossier)
    sous = slide.get("sous_texte")
    rubrique = slide.get("rubrique")
    nom_fond = slide.get("fond", fond_defaut)
    if nom_fond not in FONDS:
        print(f"  ! fond « {nom_fond} » inconnu, crème utilisé (choix : {', '.join(FONDS)})")
        nom_fond = "creme"
    fond, blob1, blob2 = FONDS[nom_fond]
    # Sur fond soleil, on surligne en vieux rose avec texte crème (règle de la charte)
    if nom_fond == "soleil":
        surligne, surligne_texte, couleur_soleil = COULEURS["vieux_rose"], COULEURS["creme"], COULEURS["vieux_rose"]
    else:
        surligne, surligne_texte, couleur_soleil = COULEURS["jaune_soleil"], COULEURS["texte"], COULEURS["jaune_soleil"]
    rubrique_html = f'<p class="rubrique">{html.escape(rubrique)}</p>' if rubrique else ""
    soleil_html = SOLEIL.format(couleur=couleur_soleil) if slide.get("soleil") else ""
    sous_html = f'<p class="sous">{html.escape(espaces_insecables(sous))}</p>' if sous else ""
    classe_slide, taille = "", taille_police(texte)

    if slide.get("photo_forme") == "detouree" and photo_html:
        # Couverture : texte en haut, photo détourée posée en bas sur un blob
        classe_slide = " avec-couv"
        photo_html = photo_html.replace('class="photo detouree"', 'class="detour"')
        contenu = (f'<div class="detour-blob" style="background:{blob1 if nom_fond != "soleil" else COULEURS["creme"]}"></div>'
                   f'{photo_html}<div class="couv">{soleil_html}{rubrique_html}'
                   f'<h1>{texte_en_html(texte, slide.get("mot_cle"))}</h1>{sous_html}</div>')
    elif slide.get("titre"):
        # Slide idée : titre court + 1 à 2 phrases + encadré « À retenir » ou « Essaie »
        enc = slide.get("encadre")
        enc_html = ""
        if enc:
            type_enc = enc.get("type", "À retenir")
            classe = " essaie" if type_enc.lower().startswith("essaie") else ""
            enc_html = (f'<div class="encadre{classe}"><p class="etiquette">{html.escape(type_enc)}</p>'
                        f'<p class="txt">{html.escape(espaces_insecables(enc["texte"]))}</p></div>')
        contenu = (f'<div class="idee centre">{rubrique_html}<h1>{texte_en_html(slide["titre"], slide.get("mot_cle"))}</h1>'
                   f'<p class="corps">{html.escape(espaces_insecables(texte))}</p>{enc_html}</div>')
    else:
        classe_centre = " avec-photo" if photo_html else ""
        if photo_html:
            taille = min(taille, 58)
        contenu = (f'<div class="centre{classe_centre}">{soleil_html}{rubrique_html}{photo_html}'
                   f'<h1>{texte_en_html(texte, slide.get("mot_cle"))}</h1>{sous_html}</div>')

    return GABARIT.format(
        fond=fond,
        blob1=blob1,
        blob2=blob2,
        surligne=surligne,
        surligne_texte=surligne_texte,
        w=LARGEUR,
        h=HAUTEUR,
        taille=taille,
        numero=numero,
        contenu=contenu,
        classe_slide=classe_slide,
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
    fond_defaut = donnees.get("fond", "creme")
    total = len(slides)

    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        navigateur = p.chromium.launch()
        page = navigateur.new_page(viewport={"width": LARGEUR, "height": HAUTEUR})
        for i, slide in enumerate(slides, start=1):
            numero = f"{i}/{total}" if numeroter and total > 1 else ""
            page.set_content(construire_html(slide, numero, pseudo, fond_defaut, chemin.parent), wait_until="networkidle")
            page.evaluate("document.fonts.ready")
            sortie = chemin.parent / f"slide-{i:02d}.png"
            page.screenshot(path=str(sortie), clip={"x": 0, "y": 0, "width": LARGEUR, "height": HAUTEUR})
            # Vérifie que le texte ne déborde pas de la zone centrale
            deborde = page.evaluate(
                "(() => { const els = [...document.querySelector('.centre, .couv').children];"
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
