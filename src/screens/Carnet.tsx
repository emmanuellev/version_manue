import { useState } from 'react'
import { VALUES } from '../data/content'
import { PORTRAIT } from '../data/identite'
import { today, uid } from '../store'
import type { Props } from './types'

const fmt = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })

export default function Carnet({ state, update, go, reward }: Props) {
  const [note, setNote] = useState('')
  const [showLetter, setShowLetter] = useState(false)
  const core = VALUES.filter(v => state.coreValues.includes(v.id))
  const id = state.identity
  const surfees = state.sos.filter(s => s.outcome === 'vote').length

  const addNote = () => {
    update(s => ({ ...s, journal: [{ id: uid(), date: today(), prompt: 'Note', text: note.trim() }, ...s.journal] }))
    setNote('')
    reward(3, 'Noté.')
  }
  const toggleEnv = (envId: string) => {
    const item = state.environment.find(e => e.id === envId)
    update(s => ({ ...s, environment: s.environment.map(e => e.id === envId ? { ...e, done: !e.done } : e) }))
    if (item && !item.done) reward(5, 'Ton environnement vote pour elle maintenant.')
  }

  return (
    <div className="fade-in">
      <div className="top"><h1 style={{ margin: 0 }}>Mon carnet</h1><span><button className="btn lien" onClick={() => go({ name: 'intro' })}>Comment ça marche</button><button className="btn lien" onClick={() => go({ name: 'apropos' })}>À propos</button></span></div>

      {id ? (
        <div className="card identity">
          <span className="tag">Ma future moi</span>
          {id.statements.map(s => <h3 key={s} style={{ marginBottom: 6 }}>{s}</h3>)}
          <div className="small" style={{ marginTop: 10 }}>
            {PORTRAIT.filter(p => id.portrait[p.id]?.trim()).map(p => <p key={p.id} style={{ marginBottom: 4 }}><strong>{p.q}</strong> {id.portrait[p.id]}</p>)}
          </div>
          {id.letter && (showLetter
            ? <div className="letter fade-in">{id.letter}</div>
            : <button className="btn secondaire" onClick={() => setShowLetter(true)}>💌 Relire sa lettre</button>)}
          <button className="btn lien" onClick={() => go({ name: 'identite' })}>Faire évoluer ma future moi</button>
        </div>
      ) : (
        <div className="card identity">
          <p>Ta future moi n'est pas encore créée.</p>
          <button className="btn" onClick={() => go({ name: 'identite' })}>La créer</button>
        </div>
      )}

      <div className="stats">
        <div><strong>{state.votes.length}</strong><span>votes pour elle</span></div>
        <div><strong>{surfees}</strong><span>envies surfées</span></div>
        <div><strong>{state.miniLog.filter(l => l.status === 'fait').length}</strong><span>votes quotidiens</span></div>
      </div>

      {state.environment.length > 0 && (
        <div className="card sauge">
          <span className="tag">Mon terrain · coche quand c'est en place</span>
          <div className="stack">
            {state.environment.map(e => (
              <label key={e.id} className="check">
                <input type="checkbox" checked={e.done} onChange={() => toggleEnv(e.id)} />
                <span>{e.kind === 'facile' ? '✅' : '🚫'} {e.text}</span>
              </label>
            ))}
          </div>
          <button className="btn lien" onClick={() => go({ name: 'terrain' })}>Modifier mon terrain</button>
        </div>
      )}

      {state.plans.length > 0 && (
        <div className="card lilas">
          <span className="tag">Mes plans si… alors…</span>
          {state.plans.map(p => <p key={p.id} className="small" style={{ marginBottom: 6 }}><strong>Si</strong> {p.moment.toLowerCase()} → {p.response}</p>)}
        </div>
      )}

      <div className="card soleil">
        <span className="tag">Mes valeurs-soleil</span>
        {core.length ? (
          <div className="chips" style={{ marginTop: 6 }}>{core.map(v => <span key={v.id} className="chip on">{v.label}</span>)}</div>
        ) : <p className="small" style={{ margin: 0 }}>Pas encore triées.</p>}
        <button className="btn lien" onClick={() => go({ name: 'valeurs' })}>{core.length ? 'Refaire le tri' : 'Faire le tri'}</button>
      </div>

      {state.beliefs.length > 0 && (
        <>
          <h2>Mes phrases réécrites</h2>
          {state.beliefs.map(b => (
            <div key={b.id} className="card ciel">
              <p className="small" style={{ textDecoration: 'line-through', marginBottom: 4 }}>{b.text}</p>
              <h3 style={{ margin: 0 }}>{b.reframe}</h3>
            </div>
          ))}
        </>
      )}

      {state.sos.length > 0 && (
        <>
          <h2>Mes moments critiques</h2>
          <p className="small muted">Ce que tes envies t'apprennent. Regarde les besoins qui reviennent : c'est là qu'il faut préparer le terrain.</p>
          {state.sos.slice(0, 10).map(s => (
            <div key={s.id} className="entry">
              <div className="d">{fmt(s.date)} · {s.outcome === 'vote' ? '🌞 surfée' : '🌙 pas cette fois'}{s.besoin && ` · ${s.besoin}`}</div>
              <div>{s.envie} ({s.avant}/10){s.note && ` : ${s.note}`}</div>
            </div>
          ))}
        </>
      )}

      <h2>Mes traces</h2>
      <div className="card">
        <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Une pensée, une victoire, une prise de conscience…" />
        <div style={{ marginTop: 10 }}><button className="btn" disabled={!note.trim()} onClick={addNote}>Ajouter</button></div>
      </div>
      {[...state.journal.map(j => ({ ...j, kind: 'j' })), ...state.votes.map(v => ({ id: v.id, date: v.date, prompt: 'Vote', text: v.text, kind: 'v' }))]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 40)
        .map(j => (
          <div key={j.id} className="entry">
            <div className="d">{fmt(j.date)}{j.prompt && ` · ${j.prompt}`}</div>
            <div>{j.text}</div>
          </div>
        ))}
    </div>
  )
}
