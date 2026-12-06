# Kit de visibilité — version_manue

> **À jour : ta stratégie vit désormais dans ton QG** (`qg/index.html`, publié dans ton espace Claude). Elle est centrée sur ton histoire et ta communauté Instagram, pas sur l'app. Les fichiers ci-dessous datent du premier kit, centré sur l'app : garde-les comme réserve d'idées.

Tout ce qu'il faut pour faire connaître l'app, prêt à l'emploi.

| Fichier | Contenu | Quand l'utiliser |
|---|---|---|
| [01-strategie.md](01-strategie.md) | Positionnement, cible, ton, 5 piliers, plateformes, tunnel, indicateurs | À lire en premier (15 min) |
| [02-calendrier-30-jours.md](02-calendrier-30-jours.md) | 30 jours de publications rédigées (Instagram, LinkedIn, stories, défi 7 jours) | À programmer chaque dimanche |
| [03-scripts-videos.md](03-scripts-videos.md) | 6 scripts Reels/TikTok + 10 accroches de réserve | Le jour du tournage |
| [04-bios-et-profils.md](04-bios-et-profils.md) | Bios Instagram/TikTok/LinkedIn/Pinterest, stories à la une, signature | Avant le lancement |
| [05-lancement-et-newsletter.md](05-lancement-et-newsletter.md) | Plan de lancement, séquence e-mail de bienvenue, messages de collaboration, pitch presse | Semaine de lancement |
| [landing/](landing/index.html) | Page de présentation (le « lien en bio ») | À publier sur Netlify (glisser-déposer le dossier) |
| [visuels/](visuels/) | 32 visuels PNG + leur générateur | Prêts à publier |

## Les visuels (`visuels/`)
- `carrousel-signes-01` à `10` : le carrousel « 7 signes que tu t'es trop adaptée » (1080×1350)
- `citation-01` à `08` : citations et questions du jour (1080×1350)
- `defi-jour-1` à `7` : le défi « 7 jours pour te retrouver » (1080×1350)
- `une-01` à `06` : couvertures des stories à la une (1080×1080)
- `banniere-linkedin.png` (1584×396)

**Créer de nouveaux visuels** : ajoute une phrase dans les tableaux `CITATIONS`, `SIGNES` ou `DEFI` de `visuels/generer.mjs`, puis lance :
```bash
npm i -D playwright && npx playwright install chromium   # une seule fois
node communication/visuels/generer.mjs
```

## Avant de publier : à remplacer
Cherche les crochets dans les fichiers : `[LIEN]`, `[LIEN_APP]`, `[LIEN_NEWSLETTER]`, `[LIEN_INSTAGRAM]`, `[LIEN_COMMUNAUTE]`.
Relis aussi les passages à la première personne (post LinkedIn « fondatrice », bio LinkedIn, vidéo 6) pour qu'ils collent à ton histoire réelle.

## Trois règles non négociables
1. **Seulement des témoignages réels**, partagés avec l'accord de la personne.
2. **Une source pour chaque affirmation scientifique** (elles sont déjà indiquées).
3. **Aucune promesse thérapeutique.** L'app accompagne, elle ne soigne pas.
