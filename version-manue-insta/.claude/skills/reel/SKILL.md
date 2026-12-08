---
name: reel
description: Conçoit un reel Instagram @version_manue — script de voix off, plan de tournage face caméra, ou reel animé en motion design rendu en MP4 avec Remotion. À utiliser pour toute demande de reel ou de vidéo verticale.
---

# Reel

> **Avant de commencer :** lis `references/strategie-instagram-version-manue.md` et `references/charte/charte-version-manue.md`.

## 1. Choisir le type
- **Méthode animée** (motion design, sans tournage) : comparaison → résultat fade → méthode en 3 ou 4 étapes qui se construit → « l'astuce que personne ne fait » → résultat → « Commente [MOT] ». Environ 40 s.
- **Face caméra + carte titre** : Manue parle, une carte crème avec le titre reste à l'écran. 15 à 30 s.
- **Coulisses** : plans du quotidien filmés au téléphone, voix off ou texte à l'écran. 7 à 15 s.

## 2. Écrire
- 3 accroches au choix pour les 2 premières secondes (texte à l'écran + voix).
- Script de voix off en phrases courtes, une phrase par plan, avec le minutage.
- Une seule idée par reel. La fin appelle une action (commenter un mot, partager, « tu veux l'épisode 2 ? »).
- Ce qui touche à ma vie et n'est pas dans le journal va entre [crochets].
- Pour la face caméra : donne-moi un plan de tournage simple (cadrage vertical, du haut de la poitrine au-dessus de la tête, lumière d'une fenêtre, 2 ou 3 prises, 1 seconde de silence avant et après).

## 3. Reel méthode animée : générer la vidéo
Le projet Remotion est dans `outils/reel/`. S'il n'existe pas encore, crée-le (Remotion, React, TypeScript) avec :
- Format 1080 × 1920, 30 fps.
- Fond crème #F6F3EF (ou un pastel de la charte) avec grain léger (filtre SVG feTurbulence), un halo soleil très doux qui bouge lentement et un ou deux blobs pastel en arrière-plan.
- En haut au centre : « VERSION MANUE » en petites capitales espacées, entre deux fines lignes, avec un petit soleil couleur soleil #E8B464. Juste au-dessus, une barre de progression en segments, un segment par étape.
- Titre de scène en haut à gauche : ligne 1 en Cormorant Garamond droit, chocolat #6C392D ; ligne 2 en italique, avec le mot clé surligné en soleil #E8B464.
- Cartes lin #EBD9C9 ou crème arrondies (28 à 46 px), sans ombre dure. Rubriques en pastille vieux rose #955A59, texte crème en petites capitales ; étiquettes secondaires en pastille pastel (rose poudré, pêche, sauge, lilas, beurre, ciel).
- Sous-titres en bas, mot par mot, en Nunito Sans gras, texte chocolat, avec le mot clé surligné en soleil.
- Animations douces : fondus, glissements de 12 à 20 px, texte tapé lettre par lettre, éléments qui s'empilent.
- Les scènes sont décrites dans un fichier JSON par reel (`contenus/.../reel.json`) : titre ligne 1, titre ligne 2, type de visuel (to-do, grille, étapes, carte-texte, curseur, clip, commentaire), textes, durée, sous-titre. Un même composant sert pour tous les reels.
- Le clip face caméra éventuel est un fichier vidéo dans le dossier du reel, affiché dans un cadre vertical arrondi.
- La voix off est un fichier audio dans le dossier du reel. Si elle manque, génère la vidéo muette avec les sous-titres.

Rends le MP4 dans `contenus/AAAA-MM-JJ-sujet/reel.mp4` et montre une image de la scène 1 à Manue avant le rendu complet.

## 4. Livrer
Dans `contenus/AAAA-MM-JJ-sujet/` : `script.md` (accroches, voix off minutée, texte à l'écran), `tournage.md` si besoin, `legende.md`, le MP4 si c'est un reel animé, et `a-completer.md`.
