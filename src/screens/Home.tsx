import { useState } from 'react'
import { CARDS } from '../data/content'
import { APP_VERSION, WHATS_NEW, levelOf, statementOfDay, today, uid } from '../store'
import { Sun } from '../ui'
import { InstallBanner } from '../install'
import { nextStage, STAGES } from './Parcours'
import type { Props } from './types'

const KIND_LABEL = { question: 'Question', defi: 'Mini-défi', eclairage: 'Éclairage' }
const KIND_COLOR = { question: 'peche', defi: 'sauge', eclairage: 'lilas' }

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
  const [libre, setLibre] = useState('')
  const statement = statementOfDay(state)
  const votesToday = state.votes.filter(v => v.date === today())
  const stage = nextStage(state)

  const draw = () => {
    if (!card) {
      const seen = new Set(state.journal.slice(0, 20).map(j => j.prompt))
      const pool = CARDS.filter(c => !seen.has(c.title))
      const list = pool.length ? pool : CARDS
      const id = list[Math.floor(Math.random() * list.length)].id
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
    reward(5, card.kind === 'defi' ? 'Défi relevé. Un vote de plus pour elle.' : 'Noté dans ton carnet.')
  }

  const addVote = () => {
    update(s => ({ ...s, votes: [{ id: uid(), date: today(), text: libre.trim(), source: 'libre' as const }, ...s.votes] }))
    setLibre('')
    reward(5, 'Vote enregistré. Elle prend forme.')
  }

  const miniToday = state.miniLog.find(l => l.date === today())
  const yesterday = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })()
  const missedYesterday = state.miniLog.find(l => l.date === yesterday)?.status === 'pas-aujourdhui'
  const markMini = (status: 'fait' | 'pas-aujourdhui') => {
    update(s => ({
      ...s,
      miniLog: [{ date: today(), status }, ...s.miniLog.filter(l => l.date !== today())],
      votes: status === 'fait' && s.recipe ? [{ id: uid(), date: today(), text: s.recipe.action, source: 'mini' as const }, ...s.votes] : s.votes,
    }))
    if (status === 'fait') reward(10, 'YES ! Dis-toi « c\'est tout elle ». Cette émotion grave l\'habitude.', true)
    else reward(2, missedYesterday ? 'Ok. Demain, on applique la règle : jamais deux fois de suite.' : 'Merci d\'être honnête. Rater une fois ne casse rien.')
  }

  return (
    <div className="fade-in">
      <div className="top" style={{ marginBottom: 4 }}>
        <h1 style={{ margin: 0 }}>{greeting()} {state.name} ☀</h1>
        <button className="aide" onClick={() => go({ name: 'intro' })} aria-label="Comment ça marche">?</button>
      </div>

      <InstallBanner />

      {state.seenVersion !== APP_VERSION && (
        <div className="card soleil fade-in">
          <span className="tag">✨ Nouveautés · version {APP_VERSION}</span>
          <h3>L'app a évolué depuis ta dernière visite</h3>
          <ul className="news">{WHATS_NEW.map(n => <li key={n}>{n}</li>)}</ul>
          <div className="row">
            <button className="btn" onClick={() => { update(s => ({ ...s, seenVersion: APP_VERSION })); go({ name: 'intro' }) }}>Voir l'intro</button>
            <button className="btn secondaire" onClick={() => update(s => ({ ...s, seenVersion: APP_VERSION }))}>J'ai compris</button>
          </div>
        </div>
      )}

      {stage && (
        <div className="card guide">
          <span className="tag">Par où commencer · {STAGES.filter(s => s.done(state)).length}/4</span>
          <h3 style={{ marginBottom: 10 }}>{STAGES.some(s => s.done(state)) ? 'Continue ton parcours' : 'Bienvenue ! Voici ton chemin'}</h3>
          <ol className="guide-list">
            {STAGES.map(s => (
              <li key={s.n} className={s.done(state) ? 'fait' : s.n === stage.n ? 'actuel' : ''}>
                <span className="guide-n">{s.done(state) ? '✔' : s.n}</span>
                <span><strong>{s.title}</strong> · {s.subtitle} <span className="muted small">({s.duree})</span></span>
              </li>
            ))}
          </ol>
          <button className="btn" onClick={() => go(stage.screen)}>{STAGES.some(s => s.done(state)) ? `Étape ${stage.n} : ${stage.title}` : 'Commencer (5 min)'}</button>
          <p className="small muted" style={{ margin: '10px 0 0' }}>En attendant, tu peux déjà tirer ta carte du jour et noter tes votes plus bas.</p>
        </div>
      )}

      {statement ? (
        <div className="card identity">
          <span className="tag">Aujourd'hui, j'incarne</span>
          <h2 style={{ margin: 0 }}>{statement}</h2>
        </div>
      ) : null}

      <button className="sos" onClick={() => go({ name: 'sos' })}>
        <span className="sos-ico">🌊</span>
        <span><strong>J'ai une envie, je vais craquer</strong><br /><span className="small">Ouvre ça avant de décider. 2 minutes.</span></span>
      </button>

      <h2>Mes votes du jour</h2>
      <p className="small muted" style={{ marginTop: -4 }}>Chaque action faite comme ta future toi est un vote pour elle. Plus tu votes, plus ton soleil grandit.</p>
      {state.recipe && (
        <div className="card sauge">
          <span className="tag">Mon vote quotidien</span>
          <p style={{ fontWeight: 700 }}>Après {state.recipe.anchor}, je {state.recipe.action}.</p>
          {miniToday ? (
            <p style={{ margin: 0 }}>{miniToday.status === 'fait' ? '🎉 Fait aujourd\'hui.' : '🌙 Pas aujourd\'hui. Demain, jamais deux fois de suite.'}</p>
          ) : (
            <>
              {missedYesterday && <p className="small"><strong>Hier tu as raté, et c'est ok.</strong> Aujourd'hui compte double : jamais deux fois de suite.</p>}
              <div className="row">
                <button className="btn" onClick={() => markMini('fait')}>C'est fait !</button>
                <button className="btn secondaire" onClick={() => markMini('pas-aujourdhui')}>Pas aujourd'hui</button>
              </div>
            </>
          )}
        </div>
      )}
      <div className="card">
        <label className="q" htmlFor="vote-libre" style={{ marginTop: 0 }}>Qu'as-tu fait aujourd'hui comme elle l'aurait fait ?</label>
        <div className="row">
          <input id="vote-libre" type="text" value={libre} onChange={e => setLibre(e.target.value)} placeholder="J'ai pris une pomme au lieu des biscuits…" />
          <button className="btn" style={{ flex: 'none', width: 'auto' }} disabled={!libre.trim()} onClick={addVote}>+1</button>
        </div>
        {votesToday.length > 0 && (
          <ul className="votes">
            {votesToday.map(v => <li key={v.id}>🗳 {v.text}</li>)}
          </ul>
        )}
      </div>

      <div className="card soleil" style={{ textAlign: 'center' }}>
        <div className="sun-wrap"><Sun eclats={state.eclats} /></div>
        <h3 style={{ marginBottom: 2 }}>{level.name}</h3>
        <p className="muted small" style={{ marginBottom: 4 }}>{level.text}</p>
        <div className="bar"><span style={{ width: `${Math.round(progress * 100)}%` }} /></div>
        <p className="small muted" style={{ margin: 0 }}>
          {state.eclats} votes pour elle{next ? ` · encore ${next.min - state.eclats} pour « ${next.name} »` : ''}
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
                  <p style={{ fontWeight: 700, margin: 0 }}>✔ Fait pour aujourd'hui. Nouvelle carte demain.</p>
                ) : (
                  <div className="stack">
                    <textarea value={answer} onChange={e => setAnswer(e.target.value)}
                      placeholder={card.kind === 'defi' ? "Comment ça s'est passé ? (facultatif)" : 'Écris ce qui vient, sans te censurer…'} />
                    <button className="btn" disabled={card.kind !== 'defi' && !answer.trim()} onClick={saveCard}>
                      {card.kind === 'defi' ? 'Défi relevé (+5)' : 'Garder ma réponse (+5)'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

    </div>
  )
}
