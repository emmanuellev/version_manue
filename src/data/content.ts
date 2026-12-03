// Contenus de l'app. Ton : tutoiement, doux mais franc.

export interface Value { id: string; label: string; hint: string }

// Inspiré du « Personal Values Card Sort » (Miller, C'de Baca, Matthews & Wilbourne, 2001)
// et des exercices de clarification des valeurs de l'ACT (Hayes ; Russ Harris).
export const VALUES: Value[] = [
  { id: 'liberte', label: 'Liberté', hint: 'Choisir ma route, mon rythme.' },
  { id: 'creativite', label: 'Créativité', hint: 'Inventer, créer, faire à ma façon.' },
  { id: 'aventure', label: 'Aventure', hint: "Oser l'inconnu, sortir des sentiers." },
  { id: 'calme', label: 'Paix intérieure', hint: 'Du calme dedans, même quand ça bouge dehors.' },
  { id: 'authenticite', label: 'Authenticité', hint: 'Être la même dedans et dehors.' },
  { id: 'famille', label: 'Famille', hint: 'Prendre soin des miens.' },
  { id: 'amitie', label: 'Amitié', hint: 'Des liens choisis et vrais.' },
  { id: 'amour', label: 'Amour', hint: 'Aimer et me laisser aimer.' },
  { id: 'reconnaissance', label: 'Reconnaissance', hint: 'Que ce que je fais soit vu.' },
  { id: 'reussite', label: 'Réussite', hint: 'Atteindre ce que je vise.' },
  { id: 'securite', label: 'Sécurité', hint: 'Avoir une base solide.' },
  { id: 'apprendre', label: 'Apprendre', hint: 'Grandir, comprendre, découvrir.' },
  { id: 'beaute', label: 'Beauté', hint: "M'entourer de ce qui est beau." },
  { id: 'humour', label: 'Légèreté', hint: 'Rire, jouer, ne pas tout prendre au sérieux.' },
  { id: 'justice', label: 'Justice', hint: 'Défendre ce qui est juste.' },
  { id: 'transmettre', label: 'Transmettre', hint: 'Partager ce que je sais.' },
  { id: 'nature', label: 'Nature', hint: 'Me sentir reliée au vivant.' },
  { id: 'sante', label: 'Santé', hint: 'Prendre soin de mon corps.' },
  { id: 'independance', label: 'Indépendance', hint: 'Ne dépendre de personne.' },
  { id: 'perfection', label: 'Perfection', hint: 'Que tout soit impeccable.' },
  { id: 'devouement', label: 'Dévouement', hint: 'Passer les autres avant moi.' },
  { id: 'harmonie', label: 'Harmonie', hint: 'Éviter les conflits, que tout le monde aille bien.' },
  { id: 'audace', label: 'Audace', hint: 'Prendre des risques, me lancer.' },
  { id: 'spiritualite', label: 'Spiritualité', hint: 'Me relier à plus grand que moi.' },
  { id: 'plaisir', label: 'Plaisir', hint: 'Savourer, profiter.' },
  { id: 'utilite', label: 'Utilité', hint: 'Servir à quelque chose.' },
  { id: 'abondance', label: 'Abondance', hint: "Gagner bien ma vie, ne manquer de rien." },
  { id: 'simplicite', label: 'Simplicité', hint: "Aller à l'essentiel." },
  { id: 'courage', label: 'Courage', hint: 'Avancer même avec la peur.' },
  { id: 'loyaute', label: 'Loyauté', hint: 'Être fidèle à mes engagements.' },
]

export type CardKind = 'question' | 'defi' | 'eclairage'
export interface DailyCard { id: string; kind: CardKind; title: string; text: string; source?: string }

// Le tirage du jour : une carte, deux minutes, pas plus.
export const CARDS: DailyCard[] = [
  { id: 'q1', kind: 'question', title: "Petite fille", text: "Enfant, tu pouvais passer des heures à faire quoi ? Ne réfléchis pas, écris le premier truc qui vient." },
  { id: 'q2', kind: 'question', title: "Le « oui » de trop", text: "À quoi as-tu dit oui cette semaine alors que tout ton corps disait non ?" },
  { id: 'q3', kind: 'question', title: "Sans témoin", text: "Si personne ne pouvait jamais savoir ce que tu fais demain, que ferais-tu différemment ?" },
  { id: 'q4', kind: 'question', title: "Le tri du placard", text: "Une habitude que tu gardes uniquement pour faire plaisir à quelqu'un. Laquelle ?" },
  { id: 'q5', kind: 'question', title: "Les jalousies utiles", text: "Qui t'agace ou te rend un peu jalouse en ce moment ? Qu'a-t-elle que tu t'interdis ?", source: "La jalousie comme boussole des désirs — Julia Cameron, Libérez votre créativité" },
  { id: 'q6', kind: 'question', title: "Ton énergie", text: "Aujourd'hui, à quel moment t'es-tu sentie vraiment vivante, même 30 secondes ?" },
  { id: 'q7', kind: 'question', title: "Le « il faudrait »", text: "Écris trois phrases qui commencent par « il faudrait que… ». Puis barre celles qui ne viennent pas de toi." },
  { id: 'q8', kind: 'question', title: "Dans 5 ans", text: "Imagine-toi dans 5 ans, si tu continues exactement comme aujourd'hui. Qu'est-ce que tu ressens ?" },
  { id: 'q9', kind: 'question', title: "La phrase qu'on t'a collée", text: "« Toi, tu es plutôt… » : quelle étiquette t'a-t-on donnée petite ? Est-ce qu'elle t'appartient encore ?" },
  { id: 'q10', kind: 'question', title: "Le non sans excuse", text: "Si tu pouvais dire non sans te justifier, à quoi le dirais-tu en premier ?" },
  { id: 'q11', kind: 'question', title: "Ce qui te ressemble", text: "Trois petites choses de ta journée qui te ressemblaient vraiment. Même minuscules." },
  { id: 'q12', kind: 'question', title: "La version d'avant", text: "Qu'est-ce que tu as arrêté de faire pour être plus « facile à vivre » ?" },
  { id: 'd1', kind: 'defi', title: "Commande pour toi", text: "Aujourd'hui, choisis un truc (un plat, une musique, un film) uniquement selon TON envie. Sans demander l'avis de personne." },
  { id: 'd2', kind: 'defi', title: "Le non doux", text: "Dis un petit « non » aujourd'hui. Sans te justifier plus d'une phrase. Note ce que ça fait." },
  { id: 'd3', kind: 'defi', title: "10 minutes à toi", text: "Bloque 10 minutes rien qu'à toi. Pas utiles. Pas productives. Juste à toi." },
  { id: 'd4', kind: 'defi', title: "Ton avis d'abord", text: "Dans une discussion, donne ton avis avant de savoir ce que pensent les autres." },
  { id: 'd5', kind: 'defi', title: "Le corps sait", text: "Avant chaque décision aujourd'hui, pose une main sur ton ventre : ça se serre ou ça s'ouvre ?", source: "Marqueurs somatiques — Antonio Damasio" },
  { id: 'd6', kind: 'defi', title: "Une envie oubliée", text: "Fais une chose minuscule liée à une envie que tu as mise de côté. Cinq minutes suffisent." },
  { id: 'd7', kind: 'defi', title: "Sans t'excuser", text: "Compte combien de fois tu dis « désolée » aujourd'hui. Remplace-en un par « merci »." },
  { id: 'd8', kind: 'defi', title: "Ta tenue", text: "Habille-toi aujourd'hui pour toi. Pas pour être correcte, pas pour passer inaperçue. Pour toi." },
  { id: 'e1', kind: 'eclairage', title: "Tu t'es adaptée pour une bonne raison", text: "Enfant, quand on doit choisir entre être soi et être aimée, on choisit d'être aimée. C'était intelligent. Aujourd'hui tu as le droit de choisir autrement. Qu'est-ce que ton adaptation t'a protégée de ?", source: "Gabor Maté — attachement vs authenticité" },
  { id: 'e2', kind: 'eclairage', title: "« Je suis comme ça »", text: "Ton cerveau change toute ta vie. « Je suis comme ça », c'est souvent « je l'ai beaucoup répété ». Quelle phrase sur toi aimerais-tu commencer à répéter ?", source: "Carol Dweck — état d'esprit de croissance ; neuroplasticité" },
  { id: 'e3', kind: 'eclairage', title: "Les objectifs qui te ressemblent tiennent", text: "Les recherches le montrent : un objectif choisi pour toi tient bien mieux qu'un objectif choisi pour plaire. Ton objectif actuel, il est pour qui ?", source: "Sheldon & Elliot — self-concordance" },
  { id: 'e4', kind: 'eclairage', title: "Rêver ne suffit pas", text: "Visualiser seulement le résultat peut te démotiver. Regarder aussi l'obstacle EN TOI, c'est ça qui fait avancer. Quel est ton obstacle intérieur du moment ?", source: "Gabriele Oettingen — WOOP" },
  { id: 'e5', kind: 'eclairage', title: "La bienveillance n'est pas de la mollesse", text: "Se parler avec douceur après un échec aide à recommencer. Se fouetter, non. Comment parlerais-tu à ta meilleure amie dans ta situation ?", source: "Kristin Neff — auto-compassion" },
  { id: 'e6', kind: 'eclairage', title: "Petit, c'est puissant", text: "Les changements qui durent commencent ridiculement petits. Quel est le plus petit pas possible vers ce que tu veux ?", source: "BJ Fogg — Tiny Habits" },
  { id: 'e7', kind: 'eclairage', title: "Le faux self", text: "On peut construire une version de soi faite pour les autres, si bien rodée qu'on la prend pour soi. Elle n'est pas fausse : elle t'a protégée. Mais elle n'est pas toute toi.", source: "Donald Winnicott — vrai self / faux self" },
  { id: 'e8', kind: 'eclairage', title: "Être vue", text: "Le sentiment d'appartenance vrai demande d'être vue telle qu'on est. S'adapter donne l'impression d'être acceptée, pas d'appartenir. Où peux-tu te montrer un peu plus aujourd'hui ?", source: "Brené Brown — The Gifts of Imperfection" },
]

export const SOURCES = [
  { who: 'Edward Deci & Richard Ryan', what: "Théorie de l'autodétermination", why: "Nous avons besoin d'autonomie, de compétence et de lien. Les motivations qui viennent de soi durent." },
  { who: 'Kennon Sheldon & Andrew Elliot', what: 'Self-concordance (1999)', why: "Base du « Test de la vraie envie » : un objectif aligné avec soi est mieux poursuivi et rend plus heureuse." },
  { who: 'Steven Hayes, Russ Harris', what: "Thérapie d'acceptation et d'engagement (ACT)", why: "Clarifier ses valeurs et agir dans leur direction, même avec l'inconfort." },
  { who: 'William R. Miller et al.', what: 'Personal Values Card Sort', why: "Base du jeu de tri des valeurs." },
  { who: 'Donald Winnicott', what: 'Vrai self / faux self', why: "Comprendre comment on se construit une version « adaptée » de soi." },
  { who: 'Gabor Maté', what: 'Attachement et authenticité', why: "Pourquoi l'enfant sacrifie son authenticité pour garder le lien, et comment la retrouver adulte." },
  { who: 'Carol Dweck', what: "État d'esprit de croissance (Mindset)", why: "Contre le « je suis comme ça » : nos qualités se développent." },
  { who: 'Byron Katie', what: 'The Work (Aimer ce qui est)', why: "Questionner une croyance : est-ce vrai ? Qui serais-tu sans cette pensée ?" },
  { who: 'Gabriele Oettingen', what: 'WOOP — contraste mental', why: "Associer souhait et obstacle intérieur pour vraiment passer à l'action." },
  { who: 'Peter Gollwitzer', what: "Intentions de mise en œuvre « Si… alors… »", why: "Prévoir sa réaction face à l'obstacle double les chances d'agir." },
  { who: 'BJ Fogg', what: 'Tiny Habits', why: "Des micro-pas accrochés à une habitude existante, et célébrés." },
  { who: 'Kristin Neff', what: 'Auto-compassion', why: "Se soutenir plutôt que se juger aide à persévérer." },
  { who: 'Brené Brown', what: 'Vulnérabilité et authenticité', why: "S'adapter n'est pas appartenir. L'appartenance demande d'être vue." },
  { who: 'Antonio Damasio', what: 'Marqueurs somatiques', why: "Le corps signale ce qui nous convient avant la pensée." },
]
