import { useState } from 'react'
import { VALUES } from '../data/content'
import { concordance, today, uid } from '../store'
import type { Props } from './types'

const fmt = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })

export default function Carnet({ state, update, go, reward }: Props) {
  const [note, setNote] = useState('')
  const core = VALUES.filter(v => state.coreValues.includes(v.id))
  const appris = VALUES.filter(v => state.valueSort[v.id] === 'appris')

  const addNote = () => {
    update(s => ({ ...s, journal: [{ id: uid(), date: today(), prompt: 'Ce qui m\'a ressemblé', text: note.trim() }, ...s.journal] }))
    setNote('')
    reward(5, 'Noté. Chaque petite trace compte.')
  }

  return (
    <div className="fade-in">
      <div className="top"><h1 style={{ margin: 0 }}>Mon carnet</h1><button className="btn lien" onClick={() => go({ name: 'apropos' })}>À propos</button></div>

      <div className="card soleil">
        <span className="tag">Mes valeurs-soleil</span>
        {core.length ? (
          <div className="chips" style={{ marginTop: 6 }}>{core.map(v => <span key={v.id} className="chip on">{v.label}</span>)}</div>
        ) : <p className="small" style={{ margin: 0 }}>Pas encore triées.</p>}
        {appris.length > 0 && <p className="small" style={{ margin: '10px 0 0' }}>🎀 Apprises : {appris.map(v => v.label).join(', ')}</p>}
        <button className="btn lien" onClick={() => go({ name: 'valeurs' })}>{core.length ? 'Refaire le tri' : 'Faire le tri'}</button>
      </div>

      <div className="card">
        <span className="tag">Ce qui m'a ressemblé aujourd'hui</span>
        <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Un moment, un choix, une sensation…" />
        <div style={{ marginTop: 10 }}><button className="btn" disabled={!note.trim()} onClick={addNote}>Ajouter (+5 ☀)</button></div>
      </div>

      {state.beliefs.length > 0 && (
        <>
          <h2>Mes phrases réécrites</h2>
          {state.beliefs.map(b => (
            <div key={b.id} className="card lilas">
              <p className="small" style={{ textDecoration: 'line-through', marginBottom: 4 }}>{b.text}</p>
              <h3 style={{ margin: 0 }}>{b.reframe}</h3>
            </div>
          ))}
        </>
      )}

      {state.goals.length > 0 && (
        <>
          <h2>Mes objectifs</h2>
          {state.goals.map(g => {
            const sc = concordance(g.scores)
            const fait = g.log.filter(l => l.status === 'fait').length
            return (
              <div key={g.id} className="card rose">
                <h3>{g.title}</h3>
                <p className="small" style={{ margin: 0 }}>
                  Vraie envie : {sc >= 3 ? '☀ forte' : sc >= -2 ? '⛅ mitigée' : '☁ faible'}
                  {g.value && ` · sert « ${VALUES.find(v => v.id === g.value)?.label} »`}
                  {g.recipe && ` · ${fait} mini-pas faits`}
                </p>
                <button className="btn lien" onClick={() => go({ name: 'woop', goalId: g.id })}>{g.recipe ? 'Voir mon plan' : 'Créer mon plan'}</button>
              </div>
            )
          })}
        </>
      )}

      <h2>Mes traces</h2>
      {state.journal.length === 0 && <p className="muted">Tes réponses aux cartes du jour apparaîtront ici.</p>}
      {state.journal.map(j => (
        <div key={j.id} className="entry">
          <div className="d">{fmt(j.date)}{j.prompt && ` · ${j.prompt}`}</div>
          <div>{j.text}</div>
        </div>
      ))}
    </div>
  )
}
