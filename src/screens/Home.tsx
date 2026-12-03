import { useState } from 'react'
import { CARDS } from '../data/content'
import { levelOf, today, uid, type Goal } from '../store'
import { Sun } from '../ui'
import { nextStage } from './Parcours'
import type { Props } from './types'

const KIND_LABEL = { question: 'Question', defi: 'Mini-défi', eclairage: 'Éclairage' }
const KIND_COLOR = { question: 'peche', defi: 'sauge', eclairage: 'lilas' }

function pickCard(lastIds: string[]) {
  const pool = CARDS.filter(c => !lastIds.includes(c.id))
  const list = pool.length ? pool : CARDS
  return list[Math.floor(Math.random() * list.length)].id
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Bonjour'
  if (h < 18) return 'Coucou'
  return 'Bonsoir'
}

export default function Home(p: Props) {
  const { state, update, go, reward } = p
  const { level, next, progress } = levelOf(state.eclats)
  const card = state.card?.date === today() ? CARDS.find(c => c.id === state.card!.id) : undefined
  const [open, setOpen] = useState(!!card)
  const [answer, setAnswer] = useState('')

  const draw = () => {
    if (!card) {
      const recent = state.journal.slice(0, 15).map(j => j.prompt).filter(Boolean) as string[]
      const id = pickCard(CARDS.filter(c => recent.includes(c.title)).map(c => c.id))
      update(s => ({ ...s, card: { date: today(), id, answered: false } }))
    }
    setOpen(true)
  }

  const saveCard = () => {
    if (!card) return
    update(s => ({
      ...s,
      card: s.card && { ...s.card, answered: true },
      journal: [{ id: uid(), date: today(), prompt: card.title, text: answer.trim() || '(fait ✔)' }, ...s.journal],
    }))
    reward(5, card.kind === 'defi' ? 'Défi relevé. Tu t\'es choisie aujourd\'hui.' : 'Noté dans ton carnet ✍️')
  }

  const activeGoal = state.goals.find(g => g.recipe)
  const stage = nextStage(state)

  return (
    <div className="fade-in">
      <h1>{greeting()} {state.name} ☀</h1>
      <div className="card soleil" style={{ textAlign: 'center' }}>
        <div className="sun-wrap"><Sun eclats={state.eclats} /></div>
        <h3 style={{ marginBottom: 2 }}>{level.name}</h3>
        <p className="muted small" style={{ marginBottom: 4 }}>{level.text}</p>
        <div className="bar"><span style={{ width: `${Math.round(progress * 100)}%` }} /></div>
        <p className="small muted" style={{ margin: 0 }}>
          ☀ {state.eclats} éclats{next ? ` · encore ${next.min - state.eclats} pour « ${next.name} »` : ''}
        </p>
      </div>

      <h2>Le tirage du jour</h2>
      <div className={`flip ${open ? 'ouvert' : ''}`}>
        <div className="flip-inner">
          <div className="face dos" onClick={draw} role="button" aria-label="Tirer la carte du jour">
            <span>Touche pour tirer ta carte</span>
          </div>
          <div className={`face recto card ${card ? KIND_COLOR[card.kind] : ''}`} style={{ marginBottom: 0 }}>
            {card && (
              <>
                <span className="tag">{KIND_LABEL[card.kind]}</span>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                {card.source && <p className="small muted">📚 {card.source}</p>}
                {state.card?.answered ? (
                  <p style={{ fontWeight: 700, margin: 0 }}>✔ Fait pour aujourd'hui. Reviens demain pour une nouvelle carte.</p>
                ) : (
                  <div className="stack">
                    <textarea value={answer} onChange={e => setAnswer(e.target.value)}
                      placeholder={card.kind === 'defi' ? "Comment ça s'est passé ? (facultatif)" : 'Écris ce qui vient, sans te censurer…'} />
                    <button className="btn" disabled={card.kind !== 'defi' && !answer.trim()} onClick={saveCard}>
                      {card.kind === 'defi' ? 'Défi relevé (+5 ☀)' : 'Garder ma réponse (+5 ☀)'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {activeGoal && <MiniPas goal={activeGoal} {...p} />}

      {stage && (
        <div className="card peche">
          <span className="tag">Ton parcours · étape {stage.n}</span>
          <h3>{stage.title}</h3>
          <p>{stage.teaser}</p>
          <button className="btn" onClick={() => go(stage.screen)}>J'y vais</button>
        </div>
      )}
    </div>
  )
}

function MiniPas({ goal, update, reward, go }: Props & { goal: Goal }) {
  const doneToday = goal.log.find(l => l.date === today())
  const mark = (status: 'fait' | 'pas-aujourdhui') => {
    update(s => ({
      ...s,
      goals: s.goals.map(g => g.id === goal.id ? { ...g, log: [{ date: today(), status }, ...g.log.filter(l => l.date !== today())] } : g),
    }))
    if (status === 'fait') reward(10, 'YES ! Célèbre-le vraiment : souris, danse, dis-toi « bien joué ».', true)
    else reward(2, "Merci d'être honnête. Demain est un autre jour, sans rattrapage.")
  }
  const count = goal.log.filter(l => l.status === 'fait').length
  return (
    <div className="card sauge">
      <span className="tag">Ton mini-pas</span>
      <h3>{goal.title}</h3>
      <p style={{ fontWeight: 700 }}>Après {goal.recipe!.anchor}, je {goal.recipe!.action}.</p>
      {goal.woop && <p className="small">Si {goal.woop.obstacle} → {goal.woop.plan}</p>}
      {doneToday ? (
        <p style={{ margin: 0 }}>{doneToday.status === 'fait' ? '🎉 Fait aujourd\'hui.' : '🌙 Pas aujourd\'hui, et c\'est ok.'} <span className="muted">· {count} fois au total</span></p>
      ) : (
        <div className="row">
          <button className="btn" onClick={() => mark('fait')}>C'est fait !</button>
          <button className="btn secondaire" onClick={() => mark('pas-aujourdhui')}>Pas aujourd'hui</button>
        </div>
      )}
      <button className="btn lien" onClick={() => go({ name: 'woop', goalId: goal.id })}>Modifier mon plan</button>
    </div>
  )
}
