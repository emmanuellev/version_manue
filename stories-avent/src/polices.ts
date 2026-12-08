import {continueRender, delayRender, staticFile} from 'remotion';

// Polices en local (public/polices) : le rendu ne dépend pas d'internet.
export const TITRE = 'Fraunces';
export const TEXTE = 'Nunito Sans';

const faces: [string, string, string][] = [
  [TITRE, 'Fraunces-variable.woff2', '100 900'], // police variable : l'épaisseur des traits s'adapte à la taille (comme sur Google Fonts)
  [TEXTE, 'NunitoSans.woff2', '200 1000'],
];

const handle = delayRender('Chargement des polices');
Promise.all(
  faces.map(([famille, fichier, poids]) => {
    const f = new FontFace(famille, `url(${staticFile('polices/' + fichier)})`, {weight: poids});
    document.fonts.add(f);
    return f.load();
  }),
)
  .then(() => continueRender(handle))
  .catch((e) => {
    console.error(e);
    continueRender(handle);
  });
