import {continueRender, delayRender, staticFile} from 'remotion';

// Polices en local (dossier public/polices) : le rendu ne dépend pas d'internet.
export const SERIF = 'Cormorant Garamond';
export const SANS = 'Nunito Sans';

const faces: [string, string, string, string][] = [
  [SERIF, 'CormorantGaramond-Medium.ttf', 'normal', '500'],
  [SERIF, 'CormorantGaramond-SemiBold.ttf', 'normal', '600'],
  [SERIF, 'CormorantGaramond-MediumItalic.ttf', 'italic', '500'],
  [SANS, 'NunitoSans.woff2', 'normal', '200 1000'],
];

const handle = delayRender('Chargement des polices');
Promise.all(
  faces.map(([famille, fichier, style, poids]) => {
    const f = new FontFace(famille, `url(${staticFile('polices/' + fichier)}) `, {style, weight: poids});
    document.fonts.add(f);
    return f.load();
  }),
)
  .then(() => continueRender(handle))
  .catch((e) => {
    console.error(e);
    continueRender(handle);
  });
