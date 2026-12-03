// Contenus « future identité », moments critiques, environnement et leçons sur le cerveau.

export const DOMAINS = [
  { id: 'corps', label: 'Corps & énergie', ex: ['bouge son corps chaque jour, même 5 minutes', 'écoute sa fatigue au lieu de la forcer'] },
  { id: 'alimentation', label: 'Alimentation', ex: ['mange ce qui lui donne de l\'énergie', 'prévoit ses en-cas comme elle prévoit ses rendez-vous', 'mange quand elle a faim, pas quand elle s\'ennuie'] },
  { id: 'travail', label: 'Travail & projets', ex: ['avance chaque jour sur ce qui compte pour elle', 'finit ce qu\'elle commence, à son rythme'] },
  { id: 'limites', label: 'Relations & limites', ex: ['dit non sans se justifier', 'demande ce dont elle a besoin'] },
  { id: 'confiance', label: 'Confiance & image', ex: ['parle d\'elle avec respect', 'prend sa place dans une pièce'] },
  { id: 'argent', label: 'Argent', ex: ['regarde ses comptes sans peur', 'ose demander le prix juste'] },
  { id: 'creativite', label: 'Créativité', ex: ['crée quelque chose chaque semaine, juste pour elle'] },
  { id: 'temps', label: 'Temps pour moi', ex: ['protège un moment pour elle chaque jour'] },
]

export const PORTRAIT = [
  { id: 'matin', q: 'Le matin, elle…' },
  { id: 'creux', q: 'Quand elle a un creux, une envie, une fringale, elle…' },
  { id: 'doute', q: 'Quand elle doute d\'elle, elle…' },
  { id: 'soir', q: 'Le soir, fatiguée, elle…' },
  { id: 'demande', q: 'Quand on lui en demande trop, elle…' },
]

export const MOMENTS = [
  { id: 'faim-rien', label: 'J\'ai faim et rien de prévu', plan: 'je mange l\'en-cas que j\'ai préparé (fruit, amandes, yaourt…)' },
  { id: 'fatigue', label: 'Je suis fatiguée en fin de journée', plan: 'je bois un grand verre d\'eau et je m\'accorde 5 minutes allongée' },
  { id: 'ennui', label: 'Je m\'ennuie', plan: 'je me demande « de quoi j\'ai vraiment envie, là ? » et je bouge 2 minutes' },
  { id: 'stress', label: 'Je suis stressée ou contrariée', plan: 'je sors respirer 2 minutes avant de décider quoi que ce soit' },
  { id: 'ecran', label: 'Le soir devant un écran', plan: 'je me prépare une tisane et je laisse le grignotage dans la cuisine' },
  { id: 'propose', label: 'On me propose (apéro, gâteau…)', plan: 'je dis « non merci, je n\'en mange pas » ou j\'en prends un peu en le savourant vraiment' },
  { id: 'flemme', label: 'J\'ai la flemme de m\'y mettre', plan: 'je fais juste les 2 premières minutes, j\'ai le droit d\'arrêter après' },
]

export const ENV_SUGGESTIONS: { text: string; kind: 'facile' | 'difficile' }[] = [
  { kind: 'facile', text: 'Avoir toujours des en-cas que j\'aime prêts (fruits, oléagineux, yaourts…)' },
  { kind: 'facile', text: 'Glisser un en-cas dans mon sac le matin' },
  { kind: 'facile', text: 'Préparer mes affaires de sport la veille, bien en vue' },
  { kind: 'facile', text: 'Mettre une gourde d\'eau sur mon bureau' },
  { kind: 'facile', text: 'Mettre les fruits à hauteur des yeux dans le frigo / sur la table' },
  { kind: 'difficile', text: 'Ne plus acheter de bonbons et biscuits pour la maison' },
  { kind: 'difficile', text: 'Ranger les tentations hors de vue (placard du haut, boîte opaque)' },
  { kind: 'difficile', text: 'Ne pas faire les courses le ventre vide' },
  { kind: 'difficile', text: 'Couper les notifications après 21h' },
]

export const BESOINS = ['Faim', 'Fatigue', 'Ennui', 'Stress / émotion', 'Automatisme', 'Récompense']

export interface Lesson { id: string; titre: string; ce: string; hack: string; source: string; couleur: string }

export const LESSONS: Lesson[] = [
  {
    id: 'pilote', couleur: 'peche', titre: 'Ton cerveau adore le pilote automatique',
    ce: "Environ 43 % de ce qu'on fait chaque jour est fait par habitude, sans vraiment décider. Les bonbons pris parce qu'il n'y avait rien d'autre, ce n'est pas un manque de volonté : c'est ton cerveau qui a pris le chemin le plus rapide et le plus connu.",
    hack: "Arrête de te demander « pourquoi je suis faible ? ». Demande-toi « quel automatisme s'est lancé, et dans quel contexte ? ». Ce n'est pas qui tu es, c'est un circuit. Et un circuit, ça se reprogramme.",
    source: 'Wendy Wood — Good Habits, Bad Habits ; Wood, Quinn & Kashy (2002)',
  },
  {
    id: 'boucle', couleur: 'sauge', titre: 'La boucle : déclencheur → action → récompense',
    ce: "Chaque habitude suit la même boucle. Un déclencheur (faim + placard vide), une action (bonbons), une récompense (sucre, réconfort rapide). Plus la boucle tourne, plus elle devient automatique.",
    hack: "Tu n'as pas besoin de supprimer l'envie. Garde le déclencheur, change l'action, et garde une récompense. « Quand j'ai faim et rien de prévu → je prends mon en-cas préparé → et je savoure. »",
    source: 'Judson Brewer — The Craving Mind ; Wendy Wood',
  },
  {
    id: 'dopamine', couleur: 'rose', titre: 'La dopamine, c\'est l\'envie, pas le plaisir',
    ce: "Le cerveau sépare « vouloir » et « aimer ». La dopamine pousse à vouloir ; elle promet un plaisir que la réalité tient rarement. Le gâteau est souvent meilleur dans ta tête que dans ta bouche.",
    hack: "La prochaine fois, si tu craques, mange-le lentement et observe vraiment : c'est comment ? Combien de temps dure le plaisir ? En regardant avec curiosité, ton cerveau met à jour la valeur de la récompense. L'envie perd de sa force, sans lutte.",
    source: 'Kent Berridge (wanting vs liking) ; Judson Brewer',
  },
  {
    id: 'vague', couleur: 'ciel', titre: 'Une envie est une vague',
    ce: "Une envie monte, atteint un pic, puis redescend, souvent en quelques minutes. Si tu ne la nourris pas et ne la combats pas, elle passe.",
    hack: "Surfe-la : localise-la dans ton corps, respire, regarde-la monter et redescendre. Le bouton « J'ai une envie » de l'app te guide pendant 2 minutes.",
    source: 'Alan Marlatt — urge surfing',
  },
  {
    id: 'environnement', couleur: 'soleil', titre: 'L\'environnement bat la volonté',
    ce: "Les personnes qui semblent avoir « beaucoup de volonté » résistent en fait… moins souvent. Elles ont organisé leur vie pour croiser moins de tentations.",
    hack: "Rends le bon choix facile et visible, le mauvais choix pénible et caché. Pas de bonbons à la maison = pas de bataille à mener à 17h. C'est ça, hacker ton cerveau.",
    source: 'Hofmann et al. (2012) ; Wendy Wood ; James Clear — Atomic Habits',
  },
  {
    id: 'sialors', couleur: 'lilas', titre: 'Décide avant, pas pendant',
    ce: "Dans le moment critique, ton cerveau fatigué choisit l'automatisme. Un plan « si… alors… » décidé à froid crée un nouveau raccourci. Les études montrent un effet fort sur le passage à l'action.",
    hack: "Pour chaque moment critique, écris ta réponse à l'avance : « Si [moment], alors je [action précise]. » Tu n'as plus à décider, juste à appliquer.",
    source: 'Peter Gollwitzer — intentions de mise en œuvre',
  },
  {
    id: 'vote', couleur: 'peche', titre: 'Chaque action est un vote',
    ce: "Tu ne changes pas d'habitudes durablement en visant un résultat (« perdre du gras »), mais en devenant quelqu'un (« je suis une femme qui prend soin de son énergie »). Chaque action est un vote pour la personne que tu deviens. Tu n'as pas besoin de l'unanimité, juste de la majorité.",
    hack: "Dans le doute, demande-toi : « Qu'est-ce que ferait la femme que j'ai choisi d'être ? ». Et dis « je ne mange pas de ça » plutôt que « je n'ai pas le droit » : la première phrase parle d'identité, la seconde de privation. Elle tient mieux.",
    source: 'James Clear — Atomic Habits ; Daphna Oyserman ; Patrick & Hagtvedt (2012)',
  },
  {
    id: 'futur', couleur: 'sauge', titre: 'Ta future toi est une inconnue pour ton cerveau',
    ce: "Quand on pense à soi dans 10 ans, le cerveau s'active presque comme quand on pense à une inconnue. Logique qu'on sacrifie ses intérêts pour le plaisir immédiat.",
    hack: "Rends-la réelle : décris-la en détail, lis la lettre qu'elle t'écrit, imagine sa journée. Plus elle est vivante, plus tu agis pour elle.",
    source: 'Hal Hershfield — Your Future Self',
  },
  {
    id: 'jamais2', couleur: 'rose', titre: 'Rater un jour ne casse rien',
    ce: "Une habitude met en moyenne 66 jours à s'installer (de 18 à 254 selon les gens). Et rater une fois ne change presque rien à la courbe.",
    hack: "Ta règle : jamais deux fois de suite. Rater, c'est humain. Abandonner après avoir raté, c'est ça qui coûte.",
    source: 'Phillippa Lally et al. (2010) ; James Clear',
  },
  {
    id: 'honte', couleur: 'ciel', titre: 'La honte fait recraquer',
    ce: "Après un écart, beaucoup se disent « de toute façon c'est fichu » et finissent le paquet. C'est l'effet « au point où j'en suis ». La culpabilité nourrit la rechute.",
    hack: "Parle-toi comme à ta meilleure amie : « Ok, c'est arrivé. Qu'est-ce que j'apprends ? ». L'auto-compassion n'est pas de la complaisance : c'est ce qui fait recommencer plus vite.",
    source: 'Polivy & Herman (effet « what-the-hell ») ; Kristin Neff',
  },
]
