# Charte graphique · @version_manue

Univers : chaleureux et lumineux. Pastels en harmonie, jaune soleil en signature.
Promesse : « On remet du TOI dans ta vie ». Cible : femmes de 35 à 45 ans, mamans, une vie « bien sur le papier » dans laquelle elles ne se reconnaissent plus.

## Couleurs principales

| Nom | Hex | Usage |
|---|---|---|
| Soleil | #E8B464 | Couleur signature, surlignage des mots clés, accents |
| Vieux rose | #955A59 | Titres forts, bandeaux, boutons, rubriques |
| Chocolat | #6C392D | Texte principal (remplace le noir) |
| Taupe | #7A5A4F | Texte secondaire |
| Rose poudré | #EEC7C4 | Formes douces, cercles décoratifs, fonds |
| Caramel | #D5AF98 | Détails, bordures |
| Lin | #EBD9C9 | Fonds de cartes |
| Crème | #F6F3EF | Fond principal (remplace le blanc) |

## Pastels d'accompagnement

| Nom | Hex | Usage |
|---|---|---|
| Pêche | #F6D2C4 | Fond, semaine 1 du calendrier |
| Sauge | #D5E4CF | Fond, semaine 2 |
| Lilas | #E8CFE6 | Fond, semaine 3 |
| Beurre | #F5EBB5 | Fond, semaine 4 |
| Ciel | #CFDFE8 | Fond alternatif |

## Typographies (Google Fonts)

- **Fraunces** : titres, en Black 900 ou Semi-bold 600.
- **Nunito Sans** : textes et labels, en Regular 400, Bold 700, Extra-bold 800 (labels en majuscules, espacement 0,12 à 0,2 em).
- **Allura** : annotations manuscrites et signature « Manue », avec parcimonie.

## Règles de style

- Jamais de noir pur ni de blanc pur : chocolat pour le texte, crème pour le fond.
- Un ou deux mots clés par titre surlignés en soleil (fond #E8B464, coins arrondis, texte chocolat). Sur fond soleil, surligner en vieux rose avec texte crème.
- Rubriques en pastille arrondie vieux rose, texte crème en majuscules.
- Cartes douces : fond lin ou crème, coins arrondis de 28 à 46 px, pas d'ombre dure.
- Formes organiques : cercles et blobs ondulés en rose poudré ou soleil, en arrière-plan.
- Photos de Manue détourées, en plan large (pas de gros plan visage), posées sur un fond pastel avec un blob derrière.
- Ton : tutoiement, chaleureux et direct, phrases courtes, pas de jargon.

## Variables CSS

```css
:root {
  --soleil: #E8B464;
  --vieux-rose: #955A59;
  --chocolat: #6C392D;
  --taupe: #7A5A4F;
  --rose-poudre: #EEC7C4;
  --caramel: #D5AF98;
  --lin: #EBD9C9;
  --creme: #F6F3EF;
  --peche: #F6D2C4;
  --sauge: #D5E4CF;
  --lilas: #E8CFE6;
  --beurre: #F5EBB5;
  --ciel: #CFDFE8;
  --font-titre: 'Fraunces', serif;
  --font-texte: 'Nunito Sans', sans-serif;
  --font-script: 'Allura', cursive;
  --radius-carte: 32px;
}
```
