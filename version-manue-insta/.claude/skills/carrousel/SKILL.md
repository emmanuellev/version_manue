---
name: carrousel
description: Écrit et génère un carrousel Instagram @version_manue (texte slide par slide, légende, images PNG 1080×1350 au style papier crème). À utiliser pour tout carrousel, « je pense », histoire, liste ou « Moi, [âge] / Moi, aujourd'hui ».
---

# Carrousel

> **Avant de commencer :** lis `references/strategie-instagram-version-manue.md` et `references/charte/charte-version-manue.md`.

## 0. Le format (stratégie, section 8)
8 slides, 1080 × 1350 :
- **Slide 1** : photo détourée de moi en plan large sur fond pastel avec un blob (`"photo_forme": "detouree"`, un PNG détouré), rubrique en pastille, accroche de moins de 10 mots qui nomme un vécu de la cible et donne une raison de swiper (un nombre, une question qui pique, une promesse concrète), 1 ou 2 mots surlignés.
- **Slides 2 à 7** : une idée par slide = `"titre"` court + `"texte"` (1 à 2 phrases) + `"encadre"` : `{"type": "À retenir" ou "Essaie", "texte": "…"}`.
- **Slide 8** : photo (`"photo_forme": "ronde"` ou `"arche"`), fond soleil, signature « Et toi, quelle version de toi te manque ? » et appel à l'action en `"sous_texte"`.
- Varie les photos et les fonds d'un carrousel à l'autre. Exemple complet : `contenus/2026-12-08-epingles/3-un-role-de-plus/carrousel.json`.

## 1. Choisir la structure
Choisis la plus adaptée au sujet :
- **Je pense** : une prise de position en 5 à 8 slides, une phrase par slide.
- **Histoire** : « Moi, [âge] / Moi, aujourd'hui », un moment par slide, tiré du journal uniquement.
- **À garder** : une liste utile (questions à se poser, signes que…), pensée pour être enregistrée et envoyée.
- **Vous m'avez dit** : des réponses de la communauté (anonymisées, avec accord), puis ce que j'en pense.

## 2. Écrire
- Propose 3 accroches pour la slide 1 (voir `references/accroches.md`) et dis laquelle tu recommandes et pourquoi.
- Slides du milieu : une idée par slide, 20 mots maximum, un ou deux mots clés surlignés en soleil. Varie le fond pastel d'un carrousel à l'autre (`"fond"`).
- Dernière slide : une question à la communauté + un appel à l'action (« Envoie-le à celle qui a besoin de l'entendre », « Commente [MOT] » ou « Enregistre-le pour [moment] »).
- Tout ce qui touche à ma vie et n'est pas dans le journal va entre [crochets].
- Relis à voix haute dans ta tête : si une phrase sonne IA ou cliché mindset, réécris-la.

## 3. Générer les images
1. Crée `contenus/AAAA-MM-JJ-sujet/carrousel.json` sur le modèle de `outils/carrousel/exemple.json` :
   - `"slides"` : une liste ; chaque slide a `"texte"` et éventuellement `"mot_cle"` (le mot ou groupe de mots exact à surligner en soleil), `"soleil"` (true/false), `"sous_texte"` (petite phrase sous la phrase principale) et `"rubrique"` (pastille vieux rose, ex. « JE PENSE »).
   - Photo facultative sur une slide : `"photo"` (chemin relatif au JSON, ex. `photos/lever-soleil.jpg`), `"photo_forme"` (`arche`, `ronde` ou `detouree` pour un PNG détouré) et `"photo_cadrage"` (ex. `center 30%`). Les photos vont dans `photos/`, qui reste hors de git, comme les PNG.
   - En haut du fichier, `"fond"` choisit le fond de tout le carrousel : `creme`, `peche`, `sauge`, `lilas`, `beurre`, `ciel`, `rose` ou `soleil`. Une slide peut avoir son propre `"fond"`.
2. Lance :
   `python outils/carrousel/render.py contenus/AAAA-MM-JJ-sujet/carrousel.json`
3. Les PNG sont créés dans le même dossier (`slide-01.png`, etc.). Ouvre-en un ou deux pour vérifier que rien ne déborde. Si une phrase est trop longue, raccourcis-la plutôt que de réduire la taille.

Première fois sur cet ordinateur : `pip install playwright` puis `python -m playwright install chromium`.

## 4. Légende
Structure : accroche qui prend position → contexte → ce que j'en pense → nuance → question ouverte → appel à l'action → « Et toi, quelle version de toi te manque ? » si ça colle. 3 à 5 hashtags ciblés maximum, en fin de légende.
Écris-la dans `legende.md`, dans le même dossier.

## 5. Livrer
Dans `contenus/AAAA-MM-JJ-sujet/` : `carrousel.json`, les PNG, `legende.md`, et un `a-completer.md` qui liste les [crochets].
