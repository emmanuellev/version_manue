import type { State } from '../store'
import type { Props, Screen } from './types'

interface Stage {
  n: number
  title: string
  subtitle: string
  teaser: string
  color: string
  screen: Screen
  done: (s: State) => boolean
}

export const STAGES: Stage[] = [
  {
    n: 1, title: 'Retrouver', subtitle: 'Le tri des valeurs', color: 'soleil',
    teaser: "Un jeu de cartes pour faire le tri entre ce qui est toi, et ce qu'on t'a appris à être.",
    screen: { name: 'valeurs' }, done: s => s.coreValues.length > 0,
  },
  {
    n: 2, title: 'Démêler', subtitle: 'Le labo « je suis comme ça »', color: 'lilas',
    teaser: "On prend une phrase qui t'enferme, et on la regarde en face. Gentiment, mais sans détour.",
    screen: { name: 'croyance' }, done: s => s.beliefs.length > 0,
  },
  {
    n: 3, title: 'Choisir', subtitle: 'Le test de la vraie envie', color: 'rose',
    teaser: "Ton objectif vient-il de toi, ou du « il faudrait » ? On vérifie avant de foncer.",
    screen: { name: 'objectif' }, done: s => s.goals.length > 0,
  },
  {
    n: 4, title: 'Oser', subtitle: 'Ton plan et ton mini-pas', color: 'sauge',
    teaser: "Ton obstacle intérieur, ton plan « si… alors… », et un pas tellement petit que tu ne peux pas échouer.",
    screen: { name: 'objectif' }, done: s => s.goals.some(g => !!g.recipe),
  },
]

export function nextStage(s: State) {
  const st = STAGES.find(x => !x.done(s))
  if (!st) return undefined
  if (st.n === 4) {
    const g = s.goals.find(g => !g.recipe)
    if (g) return { ...st, screen: { name: 'woop', goalId: g.id } as Screen }
  }
  return st
}

export default function Parcours({ state, go }: Props) {
  const firstOpen = STAGES.findIndex(x => !x.done(state))
  const allDone = firstOpen === -1
  return (
    <div className="fade-in">
      <h1>Ton parcours</h1>
      <p className="muted">Quatre étapes pour passer de « je m'adapte » à « je choisis ». Tu peux les refaire autant que tu veux : on change, et c'est le but.</p>
      {STAGES.map((st, i) => {
        const done = st.done(state)
        const locked = !allDone && i > firstOpen
        const target = st.n === 4 ? nextStage(state)?.n === 4 ? nextStage(state)!.screen : st.screen : st.screen
        return (
          <div key={st.n} className={`card ${st.color}`}>
            <button className={`etape ${done ? 'fait' : ''} ${locked ? 'ferme' : ''}`} disabled={locked} onClick={() => go(target)}>
              <span className="num">{done ? '✔' : st.n}</span>
              <span>
                <h3 style={{ margin: 0 }}>{st.title}</h3>
                <span style={{ fontWeight: 700 }}>{st.subtitle}</span>
                <span className="small" style={{ display: 'block' }}>{locked ? `🔒 S'ouvre après l'étape ${st.n - 1}` : st.teaser}</span>
              </span>
            </button>
          </div>
        )
      })}
      {allDone && (
        <div className="card">
          <h3>Tu as fait tout le parcours 🌞</h3>
          <p>Maintenant, le vrai travail, c'est le quotidien : ta carte du jour, ton mini-pas. Et quand un nouvel objectif arrive, repasse-le au test de la vraie envie.</p>
          <button className="btn" onClick={() => go({ name: 'objectif' })}>Tester un nouvel objectif</button>
        </div>
      )}
    </div>
  )
}
