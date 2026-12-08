# Studio Instagram @version_manue

## Installation (une seule fois)
1. Dézippe ce dossier où tu veux sur ton ordinateur.
2. Ouvre Claude Code dans ce dossier.
3. Écris : « Installe ce qu'il faut pour générer les carrousels ». Claude Code lancera `pip install playwright` et `python -m playwright install chromium`.

## Chaque semaine (environ 20 minutes de ton côté)
1. **Dimanche** : copie `journal/MODELE.md` en `journal/AAAA-MM-JJ.md` et réponds aux questions, même en vrac.
2. Écris à Claude Code : **« Prépare ma semaine »**. Il te propose un planning, tu valides, il produit tout dans `contenus/`.
3. Remplis les [crochets], filme ce qui est demandé, publie.
4. **En fin de semaine** : dépose des captures de tes statistiques dans `bilans/captures/` et écris **« Fais le bilan »**.

## Les autres demandes possibles
- « Fais-moi un carrousel sur [sujet] »
- « Fais-moi un reel animé sur [sujet] »
- « Prépare un post coulisses avec cette photo »
- « Réponds à ces commentaires : [colle-les] »
- « Prépare mes stories de demain »
- « Fais une veille de ce compte : [nom] » (ou dépose des captures dans `veille/captures/`)

## Les dossiers
- `CLAUDE.md` : qui tu es, tes règles, ton style. Claude Code le lit à chaque fois.
- `.claude/skills/` : les compétences (semaine, carrousel, reel, post, communauté, veille, bilan).
- `references/` : comptes inspirants, accroches, mécaniques d'attachement, et surtout **ce qui marche chez toi**.
- `journal/` : ta vraie vie. C'est la seule source que Claude a le droit d'utiliser pour te raconter.
- `contenus/` : tout ce qui est produit, un dossier par contenu.
- `outils/` : le générateur de carrousels (et le projet de reels animés une fois créé).

Claude Code prépare tout, mais c'est toi qui relis, valides et publies.
