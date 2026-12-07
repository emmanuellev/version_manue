// Tout le minutage du reel est ici, en secondes.
// Quand l'audio de Manue arrive, on recale "start/end" des scènes
// et "voix" (début/fin de chaque phrase) sur sa vraie voix.

export const FPS = 30;
export const DUREE = 38.4; // secondes
// Clip face caméra : on garde de 0,85 s (regard caméra) à 6,5 s (sourire), sans le geste de début ni la coupure de fin
export const CLIP_DEBUT = 0.85;
export const CLIP_FIN = 6.5;
// Dans voix.m4a, la voix off reprend à 35,6 s (« Alors, commente… »)
export const VOIX_REPRISE = 35.6;

export type Scene = {
  id: number;
  start: number;
  end: number;
  titre: [string, string?];
  centre?: boolean;
  // durée prévue dans le brief (s) : les animations d'une scène plus courte sont accélérées d'autant
  prevu: number;
  // phrase de voix off : *mot* = mot-clé en terracotta, | = nouveau bloc de sous-titres
  voix: string;
  // début de chaque mot dans l'audio (secondes), dans l'ordre (les | ne comptent pas)
  temps: number[];
};

// Minutage calé sur l'enregistrement de Manue (public/voix.m4a, 39,2 s), sauf la scène 10.
export const SCENES: Scene[] = [
  {id: 1, start: 0, end: 3.15, prevu: 3, titre: ['Même journée.', 'deux versions de toi'], voix: 'Même journée. Deux *versions* de toi.', temps: [0.62, 1.1, 1.76, 1.98, 2.26, 2.44]},
  {id: 2, start: 3.15, end: 5.5, prevu: 5, titre: ['Une journée', 'subie'], voix: 'Celle où tu coches tout… sauf *toi*.', temps: [3.38, 3.6, 3.74, 3.84, 4.06, 4.54, 4.78]},
  {id: 3, start: 5.5, end: 7.8, prevu: 3, titre: ['Celle de', 'tout le monde'], voix: 'La même que des *milliers* de mamans.', temps: [5.74, 6.04, 6.22, 6.38, 6.54, 6.82, 6.96]},
  {id: 4, start: 7.8, end: 10.3, prevu: 3, titre: ['La version', 'choisie'], voix: 'Il suffit de *4 questions*.', temps: [8.02, 8.5, 8.86, 9.0, 9.3]},
  {id: 5, start: 10.3, end: 13.2, prevu: 4, titre: ['La première :', 'ce que tu ressens'], voix: 'Un\u00A0: ce que tu *ressens*, vraiment.', temps: [10.48, 11.34, 11.42, 11.58, 11.7, 12.04]},
  {id: 6, start: 13.2, end: 16.8, prevu: 4, titre: ['Ton besoin', 'du jour'], voix: "Deux\u00A0: ce dont tu as *besoin* aujourd'hui.", temps: [13.42, 14.66, 14.72, 14.86, 15.06, 15.16, 15.44]},
  {id: 7, start: 16.8, end: 20.2, prevu: 4, titre: ['Un petit pas', "rien qu'à toi"], voix: 'Trois\u00A0: un *petit pas*, même de dix minutes.', temps: [17.0, 18.18, 18.26, 18.46, 19.06, 19.16, 19.36, 19.56]},
  {id: 8, start: 20.2, end: 24.8, prevu: 5, titre: ["L'astuce que", 'personne ne fait'], voix: 'Et quatre\u00A0: demande-toi ce que ferait | la version de toi que tu *aimes*.', temps: [20.4, 21.24, 21.9, 22.28, 22.5, 22.64, 22.92, 23.02, 23.36, 23.56, 23.8, 23.96, 24.12]},
  {id: 9, start: 24.8, end: 28.3, prevu: 3, titre: ['Le vrai', 'secret'], voix: "Le secret, c'est de te la poser *tous les jours*.", temps: [25.55, 25.68, 26.0, 26.28, 26.38, 26.42, 26.56, 26.8, 27.12, 27.28]},
  // scène 10 : c'est le son du clip face caméra (public/clip.mp4) qu'on entend, calé sur le début de la scène
  {id: 10, start: 28.3, end: 33.95, prevu: 3, titre: ['Ma version', 'à moi'], voix: 'Ces questions, je me les pose *chaque matin*, | dans ma *routine* matinale, ou quand je promène les chiens.', temps: [1.1, 1.82, 2.12, 2.3, 2.4, 2.5, 2.74, 3.0, 3.34, 3.88, 3.98, 4.22, 4.8, 4.98, 5.24, 5.32, 5.54, 5.7].map((t) => +(28.3 + t - 0.85).toFixed(2))},
  {id: 11, start: 33.95, end: 38.4, prevu: 3, titre: ['Commente'], centre: true, voix: "Alors, commente *VERSION* et je t'envoie mes 4 questions.", temps: [35.88, 36.16, 36.56, 36.82, 37.34, 37.46, 37.74, 37.86, 38.02].map((t) => +(t - 35.6 + 33.95).toFixed(2))},
];

export const sceneAt = (t: number) => SCENES.find((s) => t >= s.start && t < s.end) ?? SCENES[SCENES.length - 1];

export type Mot = {texte: string; cle: boolean; t: number; bloc: number};

export const motsDe = (s: Scene): Mot[] => {
  const out: Mot[] = [];
  let cle = false;
  let bloc = 0;
  for (const w of s.voix.split(/[ ]+/).filter(Boolean)) {
    if (w === '|') {
      bloc++;
      continue;
    }
    let txt = '';
    let k = false;
    w.split('*').forEach((seg, i) => {
      if (i > 0) cle = !cle;
      if (seg) {
        txt += seg;
        if (cle) k = true;
      }
    });
    const t = s.temps[out.length];
    if (t === undefined) throw new Error(`Scène ${s.id} : il manque un temps pour « ${txt} »`);
    out.push({texte: txt, cle: k, t, bloc});
  }
  if (out.length !== s.temps.length) throw new Error(`Scène ${s.id} : ${out.length} mots pour ${s.temps.length} temps`);
  return out;
};
