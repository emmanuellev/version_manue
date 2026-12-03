import { useState } from 'react'
import { Dots, Top } from '../ui'
import type { Props } from './types'

// WOOP (Gabriele Oettingen) + intentions « si… alors… » (Peter Gollwitzer) + Tiny Habits (BJ Fogg).
const ANCRES = ['mon café du matin', 'm\'être brossé les dents', 'avoir déposé les enfants', 'avoir fermé mon ordi', 'm\'être couchée']

export default function Woop({ state, update, go, reward, goalId }: Props & { goalId: string }) {
  const goal = state.goals.find(g => g.id === goalId)
  const [step, setStep] = useState(0)
  const [outcome, setOutcome] = useState(goal?.woop?.outcome ?? '')
  const [obstacle, setObstacle] = useState(goal?.woop?.obstacle ?? '')
  const [plan, setPlan] = useState(goal?.woop?.plan ?? '')
  const [anchor, setAnchor] = useState(goal?.recipe?.anchor ?? '')
  const [action, setAction] = useState(goal?.recipe?.action ?? '')

  if (!goal) return <div><Top onBack={() => go({ name: 'home' })} /><p>Objectif introuvable.</p></div>

  const finish = () => {
    const first = !goal.recipe
    update(s => ({
      ...s,
      goals: s.goals.map(g => g.id === goalId ? { ...g, woop: { outcome, obstacle, plan }, recipe: { anchor, action } } : g),
    }))
    reward(first ? 20 : 3, first ? 'Ton plan est prêt. Ton mini-pas t\'attend sur l\'accueil.' : 'Plan mis à jour.', first)
    go({ name: 'home' })
  }

  const nav = (ok: boolean, last = false) => (
    <div className="row" style={{ marginTop: 18 }}>
      {step > 0 && <button className="btn secondaire" onClick={() => setStep(step - 1)}>Retour</button>}
      <button className="btn" disabled={!ok} onClick={() => last ? finish() : setStep(step + 1)}>{last ? 'Valider mon plan' : 'Suivant'}</button>
    </div>
  )

  return (
    <div className="fade-in" key={step}>
      <Top onBack={() => go({ name: 'home' })} eclats={state.eclats} />
      <Dots n={4} at={step} />
      <p className="tag">{goal.title}</p>

      {step === 0 && (
        <>
          <h1>Imagine que c'est fait.</h1>
          <p>Ferme les yeux 30 secondes. Ton objectif est atteint. Qu'est-ce que ça change, concrètement ? Qu'est-ce que tu ressens dans ton corps ?</p>
          <textarea value={outcome} onChange={e => setOutcome(e.target.value)} placeholder="Je me sens… Je peux enfin…" />
          {nav(outcome.trim().length > 2)}
        </>
      )}

      {step === 1 && (
        <>
          <h1>Maintenant, la vérité.</h1>
          <p>Rêver seulement, ça démotive. Ce qui fait avancer, c'est de regarder l'obstacle. Mais attention : <strong>l'obstacle EN TOI</strong>. Pas le manque de temps, pas les autres.</p>
          <p className="small muted">Une peur, une habitude, une pensée, une émotion. Ex : « la peur de décevoir », « je me dis que ce n'est pas le moment », « je scrolle au lieu de… »</p>
          <textarea value={obstacle} onChange={e => setObstacle(e.target.value)} placeholder="Ce qui m'arrête vraiment, c'est…" />
          {nav(obstacle.trim().length > 2)}
        </>
      )}

      {step === 2 && (
        <>
          <h1>Ton plan « si… alors… »</h1>
          <p>Tu décides <em>maintenant</em> de ce que tu feras quand l'obstacle arrivera. Comme ça, pas besoin de volonté sur le moment.</p>
          <div className="card lilas" style={{ padding: 14 }}><strong>Si</strong> {obstacle}…</div>
          <label className="q">…alors je :</label>
          <textarea value={plan} onChange={e => setPlan(e.target.value)} placeholder="Ex : je respire 3 fois et je fais juste les 2 premières minutes." />
          {nav(plan.trim().length > 2)}
        </>
      )}

      {step === 3 && (
        <>
          <h1>Ton mini-pas</h1>
          <p>Le plus petit pas possible. Tellement petit que c'en est presque ridicule. 2 minutes max. On l'accroche à quelque chose que tu fais déjà chaque jour.</p>
          <label className="q">Après…</label>
          <input type="text" value={anchor} onChange={e => setAnchor(e.target.value)} placeholder="mon café du matin" />
          <div className="chips" style={{ marginTop: 8 }}>{ANCRES.map(a => <button key={a} className="chip" onClick={() => setAnchor(a)}>{a}</button>)}</div>
          <label className="q">…je :</label>
          <input type="text" value={action} onChange={e => setAction(e.target.value)} placeholder="ouvre mon carnet et écris une phrase" />
          {anchor && action && <div className="card sauge" style={{ marginTop: 16 }}><strong>Après {anchor}, je {action}.</strong><p className="small" style={{ margin: '6px 0 0' }}>Et juste après, tu te félicites. Vraiment. C'est la célébration qui ancre l'habitude.</p></div>}
          {nav(anchor.trim().length > 1 && action.trim().length > 1, true)}
        </>
      )}
    </div>
  )
}
