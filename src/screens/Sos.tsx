import { useEffect, useState } from 'react'
import { BESOINS } from '../data/identite'
import { statementOfDay, today, uid } from '../store'
import { Top } from '../ui'
import type { Props } from './types'

// Urge surfing (Marlatt), curiosité face à l'envie (Brewer), si… alors… (Gollwitzer), auto-compassion (Neff).
const DUREE = 120
const CONSIGNES = [
  'Inspire par le nez… expire lentement par la bouche.',
  "Où est l'envie dans ton corps ? Bouche, ventre, poitrine, mains ?",
  "Elle est forte ? Ok. Tu n'as rien à faire. Juste la regarder.",
  "Une envie, c'est une vague. Elle monte… elle va redescendre.",
  'Continue de respirer. Tu es en train de surfer.',
  "Remarque : est-ce qu'elle a déjà un peu bougé ?",
]

export default function Sos({ state, update, go, reward }: Props) {
  const [step, setStep] = useState(0)
  const [envie, setEnvie] = useState('')
  const [avant, setAvant] = useState(7)
  const [besoin, setBesoin] = useState('')
  const [t, setT] = useState(0)
  const [note, setNote] = useState('')
  const statement = statementOfDay(state)

  useEffect(() => {
    if (step !== 1) return
    const id = setInterval(() => setT(x => Math.min(DUREE, x + 1)), 1000)
    return () => clearInterval(id)
  }, [step])

  const end = (outcome: 'vote' | 'craque') => {
    update(s => ({
      ...s,
      sos: [{ id: uid(), date: today(), envie, avant, besoin, outcome, note }, ...s.sos],
      votes: outcome === 'vote' ? [{ id: uid(), date: today(), text: `Envie surfée : ${envie}`, source: 'sos' as const }, ...s.votes] : s.votes,
    }))
    if (outcome === 'vote') reward(10, 'Vote pour elle. Ton cerveau vient d\'apprendre un nouveau chemin.', true)
    else reward(3, 'Merci pour ton honnêteté. Tu viens de récolter une info précieuse.')
    go({ name: 'home' })
  }

  return (
    <div className="fade-in" key={step}>
      <Top onBack={() => go({ name: 'home' })} label="← Fermer" />

      {step === 0 && (
        <>
          <h1>Stop. Tu as bien fait d'ouvrir ça.</h1>
          <p>Tu n'as pas encore décidé. On prend 2 minutes, ensemble.</p>
          <label className="q">De quoi as-tu envie, là ?</label>
          <input type="text" value={envie} onChange={e => setEnvie(e.target.value)} placeholder="Des bonbons, des gâteaux, scroller…" autoFocus />
          <label className="q">Elle est forte comment ? <span className="muted">{avant}/10</span></label>
          <input type="range" min={0} max={10} value={avant} onChange={e => setAvant(+e.target.value)} />
          <label className="q">Ce dont tu as peut-être vraiment besoin :</label>
          <div className="chips">
            {BESOINS.map(b => <button key={b} className={`chip ${besoin === b ? 'on' : ''}`} onClick={() => setBesoin(besoin === b ? '' : b)}>{b}</button>)}
          </div>
          <div style={{ marginTop: 20 }}><button className="btn" disabled={!envie.trim()} onClick={() => setStep(1)}>Surfer la vague (2 min)</button></div>
        </>
      )}

      {step === 1 && (
        <>
          <h1 style={{ textAlign: 'center' }}>Surfe la vague</h1>
          <div className="breath" aria-hidden><span /></div>
          <p style={{ textAlign: 'center', fontWeight: 700, minHeight: 52 }}>{CONSIGNES[Math.floor(t / 20) % CONSIGNES.length]}</p>
          <div className="bar"><span style={{ width: `${(t / DUREE) * 100}%` }} /></div>
          <p className="small muted" style={{ textAlign: 'center' }}>{DUREE - t > 0 ? `${DUREE - t} s` : "C'est passé. Comment est l'envie maintenant ?"}</p>
          <button className="btn" disabled={t < 30} onClick={() => setStep(2)}>{t < DUREE ? (t < 30 ? 'Reste encore un peu…' : 'Je me sens prête') : 'Continuer'}</button>
        </>
      )}

      {step === 2 && (
        <>
          <h1>Et elle, là, maintenant ?</h1>
          {statement
            ? <div className="card soleil"><span className="tag">Ta future toi</span><h3 style={{ margin: 0 }}>{statement}</h3></div>
            : <p className="muted">Crée ta future toi (étape 3 du parcours) pour la voir ici.</p>}
          {state.plans.length > 0 && (
            <div className="card lilas">
              <span className="tag">Tes plans, décidés à froid</span>
              {state.plans.map(p => <p key={p.id} className="small" style={{ marginBottom: 6 }}><strong>Si</strong> {p.moment.toLowerCase()} → {p.response}</p>)}
            </div>
          )}
          {besoin && besoin !== 'Faim' && <p>Tu as identifié : <strong>{besoin.toLowerCase()}</strong>. Le sucre ne règle pas ça. Qu'est-ce qui le réglerait, vraiment, en 5 minutes ?</p>}
          {besoin === 'Faim' && <p>Si c'est de la vraie faim, mange ! Mais choisis ce qu'elle choisirait, elle.</p>}
          <div className="stack">
            <button className="btn" onClick={() => end('vote')}>J'ai fait le choix d'elle 🌞</button>
            <button className="btn secondaire" onClick={() => setStep(3)}>J'y vais quand même</button>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <h1>D'accord. Alors fais-le en conscience.</h1>
          <p>Pas de honte, pas de « de toute façon c'est fichu ». Fais juste une expérience :</p>
          <div className="card peche">
            <p style={{ margin: 0 }}>Mange-le <strong>lentement</strong>, sans écran. Observe vraiment : c'est si bon que ça ? Combien de temps dure le plaisir ? Et 10 minutes après, comment tu te sens ?</p>
          </div>
          <p className="small muted">En regardant l'envie avec curiosité, ton cerveau met à jour la valeur de cette récompense. C'est comme ça que l'envie perd de sa force, sans lutter.</p>
          <label className="q">Ce que tu as remarqué (tu peux revenir le noter après) :</label>
          <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="C'était… Le plaisir a duré… Après je me suis sentie…" />
          <label className="q">Qu'est-ce qui aurait rendu ce moment plus facile ?</label>
          <p className="small muted" style={{ marginTop: -4 }}>Un en-cas prêt ? Pas de bonbons dans le placard ? Ajoute-le à ton terrain depuis le parcours.</p>
          <div style={{ marginTop: 14 }}><button className="btn" onClick={() => end('craque')}>Noter et repartir</button></div>
          <p className="small" style={{ marginTop: 12 }}><strong>Ta règle : jamais deux fois de suite.</strong> Le prochain choix est un nouveau vote.</p>
        </>
      )}
    </div>
  )
}
