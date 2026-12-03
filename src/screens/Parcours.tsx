import type { State } from '../store'
import type { Props, Screen } from './types'

interface Stage {
  n: number
  duree: string
  title: string
  subtitle: string
  teaser: string
  color: string
  screen: Screen
  done: (s: State) => boolean
}

export const STAGES: Stage[] = [
  {
    n: 1, duree: '5 min', title: 'Retrouver', subtitle: 'Le tri des valeurs', color: 'soleil',
    teaser: "Faire le tri entre ce qui est toi, et ce qu'on t'a appris à être. Ta future toi se construit sur tes vraies valeurs.",
    screen: { name: 'valeurs' }, done: s => s.coreValues.length > 0,
  },
  {
    n: 2, duree: '5 min', title: 'Démêler', subtitle: 'Le labo « je suis comme ça »', color: 'lilas',
    teaser: "Ton ancienne identité tient dans quelques phrases. On les regarde en face, gentiment mais sans détour.",
    screen: { name: 'croyance' }, done: s => s.beliefs.length > 0,
  },
  {
    n: 3, duree: '10 min', title: 'Incarner', subtitle: 'Ma future moi', color: 'rose',
    teaser: "Qui choisis-tu de devenir ? Sa journée, ses réflexes, ses phrases « je suis une femme qui… », et la lettre qu'elle t'écrit.",
    screen: { name: 'identite' }, done: s => !!s.identity,
  },
  {
    n: 4, duree: '10 min', title: 'Préparer le terrain', subtitle: 'Moments critiques & environnement', color: 'sauge',
    teaser: "Tes moments où tu lâches, tes plans « si… alors… », ton environnement, et ton vote quotidien. Pour ne plus compter sur la volonté.",
    screen: { name: 'terrain' }, done: s => !!s.recipe,
  },
]

export function nextStage(s: State) {
  return STAGES.find(x => !x.done(s))
}

export default function Parcours({ state, go }: Props) {
  const next = nextStage(state)
  return (
    <div className="fade-in">
      <h1>Ton parcours</h1>
      <p className="muted">De « je m'adapte » à « je choisis qui je deviens ». Je te conseille l'ordre, mais tu es libre. Tu peux refaire chaque étape quand tu évolues.</p>
      {STAGES.map(st => {
        const done = st.done(state)
        return (
          <div key={st.n} className={`card ${st.color}`}>
            <button className={`etape ${done ? 'fait' : ''}`} onClick={() => go(st.screen)}>
              <span className="num">{done ? '✔' : st.n}</span>
              <span>
                <h3 style={{ margin: 0 }}>{st.title}</h3>
                <span style={{ fontWeight: 700 }}>{st.subtitle} · {st.duree}{next?.n === st.n ? ' · à faire maintenant' : ''}</span>
                <span className="small" style={{ display: 'block' }}>{done ? 'Fait. Touche pour revoir ou mettre à jour.' : st.teaser}</span>
              </span>
            </button>
          </div>
        )
      })}
      {!next && (
        <div className="card">
          <h3>Tu as tout posé 🌞</h3>
          <p>Maintenant, le vrai travail se fait au quotidien : tes votes, ta carte du jour, et le bouton « J'ai une envie » dans les moments critiques. Ton cerveau a besoin de répétitions, pas de perfection.</p>
        </div>
      )}
    </div>
  )
}
