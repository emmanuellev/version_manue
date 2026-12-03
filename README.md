# version_manue

App pour la femme qui s'est tellement adaptée qu'elle ne sait plus ce qui lui ressemble.
Convictions : « la réponse est en toi » et « je suis comme ça » n'est pas une fatalité.

## Ce que contient la v0.1
- **Aujourd'hui** : un soleil qui grandit avec les « éclats » (jamais de série perdue), le tirage d'une carte du jour (question, mini-défi ou éclairage sourcé), le mini-pas du jour.
- **Parcours en 4 étapes**
  1. *Retrouver* : jeu de tri des valeurs en trois piles (C'est moi / On me l'a appris / Pas moi), puis choix de 3 à 5 valeurs-soleil.
  2. *Démêler* : le labo « je suis comme ça » (questionnement de la croyance, son origine, sa réécriture).
  3. *Choisir* : le test de la vraie envie (self-concordance), avec une jauge.
  4. *Oser* : WOOP, plan « si… alors… », mini-pas accroché à une habitude.
- **Carnet** : valeurs, phrases réécrites, objectifs, traces du quotidien. Page « À propos » avec les sources.
- Données stockées uniquement sur le téléphone. Installable comme app (PWA), fonctionne hors connexion.

## Sources
Deci & Ryan, Sheldon & Elliot, ACT (Hayes, Harris), Miller (Values Card Sort), Winnicott, Gabor Maté,
Carol Dweck, Byron Katie, Gabriele Oettingen (WOOP), Peter Gollwitzer, BJ Fogg, Kristin Neff, Brené Brown, Antonio Damasio.

## Lancer en local
```bash
npm install
npm run dev
```

## Publier
1. **Sur le web (installable sur téléphone)** : `npm run build`, puis déposer le dossier `dist/` sur Netlify, Vercel ou Cloudflare Pages (gratuit). Sur le téléphone : « Ajouter à l'écran d'accueil ».
2. **Sur l'App Store / Google Play** : emballer la même app avec Capacitor (`@capacitor/core`, `@capacitor/ios`, `@capacitor/android`).
   Il faut un compte Apple Developer (99 $/an, un Mac pour iOS) et un compte Google Play (25 $ une fois).
