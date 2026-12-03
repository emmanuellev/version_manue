import { useState } from 'react'
import { ENV_SUGGESTIONS, MOMENTS } from '../data/identite'
import { uid, type EnvItem, type Plan } from '../store'
import { Dots, Top } from '../ui'
import type { Props } from './types'

// Wendy Wood (friction, contexte), Gollwitzer (si… alors…), BJ Fogg (Tiny Habits), James Clear.
const ANCRES = ['mon café du matin', "m'être brossé les dents", 'avoir déposé les enfants', 'avoir fermé mon ordi', "m'être couchée"]

export default function Terrain({ state, update, go, reward }: Props) {
  const first = state.plans.length === 0 && !state.recipe
  const [step, setStep] = useState(0)
  const [plans, setPlans] = useState<Plan[]>(state.plans)
  const [custom, setCustom] = useState('')
  const [env, setEnv] = useState<EnvItem[]>(state.environment)
  const [envCustom, setEnvCustom] = useState({ text: '', kind: 'facile' as EnvItem['kind'] })
  const [anchor, setAnchor] = useState(state.recipe?.anchor ?? '')
  const [action, setAction] = useState(state.recipe?.action ?? '')
  const N = 5

  const toggleMoment = (label: string, plan = '') => setPlans(p => p.some(x => x.moment === label) ? p.filter(x => x.moment !== label) : [...p, { id: uid(), moment: label, response: plan }])
  const toggleEnv = (text: string, kind: EnvItem['kind']) => setEnv(e => e.some(x => x.text === text) ? e.filter(x => x.text !== text) : [...e, { id: uid(), text, kind, done: false }])

  const finish = () => {
    update(s => ({ ...s, plans: plans.filter(p => p.response.trim()), environment: env, recipe: { anchor, action } }))
    reward(first ? 25 : 3, first ? 'Ton terrain est prêt. Tu n\'as plus à compter sur ta volonté.' : 'Plan mis à jour.', first)
    go({ name: 'home' })
  }

  const nav = (ok: boolean, label = 'Suivant') => (
    <div className="row" style={{ marginTop: 18 }}>
      {step > 0 && <button className="btn secondaire" onClick={() => setStep(step - 1)}>Retour</button>}
      <button className="btn" disabled={!ok} onClick={() => step === N - 1 ? finish() : setStep(step + 1)}>{label}</button>
    </div>
  )

  return (
    <div className="fade-in" key={step}>
      <Top onBack={() => go({ name: 'parcours' })} eclats={state.eclats} />
      <Dots n={N} at={step} />

      {step === 0 && (
        <>
          <h1>Ta volonté n'est pas le problème</h1>
          <p>Les bonbons pris parce qu'il n'y avait rien d'autre ? Ce n'est pas quelque chose qui manque chez toi. C'est un <strong>automatisme</strong> qui s'est lancé dans un <strong>contexte</strong> : faim + rien de prévu + sucre à portée de main.</p>
          <p>Les personnes qui semblent « disciplinées » ne résistent pas mieux. Elles se retrouvent moins souvent face à la tentation, parce qu'elles ont préparé le terrain.</p>
          <div className="card soleil"><strong>Le hack, c'est ça :</strong> repérer tes moments critiques, décider à l'avance quoi faire, et organiser ton environnement pour que le bon choix soit le plus facile.</div>
          {nav(true, 'On prépare le terrain')}
        </>
      )}

      {step === 1 && (
        <>
          <h1>Tes moments critiques</h1>
          <p>Quand est-ce que tu lâches ta future toi ? Choisis 1 à 3 moments. Sois honnête, c'est là que tout se joue.</p>
          <div className="chips">
            {MOMENTS.map(m => <button key={m.id} className={`chip ${plans.some(p => p.moment === m.label) ? 'on' : ''}`} onClick={() => toggleMoment(m.label, m.plan)}>{m.label}</button>)}
            {plans.filter(p => !MOMENTS.some(m => m.label === p.moment)).map(p => <button key={p.id} className="chip on" onClick={() => toggleMoment(p.moment)}>{p.moment}</button>)}
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <input type="text" value={custom} onChange={e => setCustom(e.target.value)} placeholder="Un autre moment…" />
            <button className="btn secondaire" style={{ flex: 'none', width: 'auto' }} disabled={!custom.trim()} onClick={() => { toggleMoment(custom.trim()); setCustom('') }}>Ajouter</button>
          </div>
          {nav(plans.length > 0)}
        </>
      )}

      {step === 2 && (
        <>
          <h1>Décide maintenant, pas pendant</h1>
          <p>Dans le moment critique, ton cerveau est fatigué et choisit le raccourci. Alors on décide à froid. J'ai proposé des réponses : adapte-les pour qu'elles soient <strong>précises et faisables</strong>.</p>
          {plans.map(p => (
            <div key={p.id} className="card lilas" style={{ padding: 14 }}>
              <p style={{ marginBottom: 6 }}><strong>Si</strong> {p.moment.charAt(0).toLowerCase() + p.moment.slice(1)}…</p>
              <label className="small" style={{ fontWeight: 700 }}>…alors je :</label>
              <textarea style={{ minHeight: 70 }} value={p.response} onChange={e => setPlans(ps => ps.map(x => x.id === p.id ? { ...x, response: e.target.value } : x))} />
            </div>
          ))}
          {nav(plans.every(p => p.response.trim().length > 2))}
        </>
      )}

      {step === 3 && (
        <>
          <h1>Ton environnement vote aussi</h1>
          <p>Rends le bon choix <strong>facile et visible</strong>, et le mauvais <strong>pénible et caché</strong>. Choisis ce que tu vas mettre en place.</p>
          {(['facile', 'difficile'] as const).map(kind => (
            <div key={kind} className={`card ${kind === 'facile' ? 'sauge' : 'rose'}`}>
              <span className="tag">{kind === 'facile' ? 'Je rends facile' : 'Je rends difficile'}</span>
              <div className="stack">
                {[...ENV_SUGGESTIONS.filter(e => e.kind === kind).map(e => e.text), ...env.filter(e => e.kind === kind && !ENV_SUGGESTIONS.some(s => s.text === e.text)).map(e => e.text)].map(text => (
                  <label key={text} className="check">
                    <input type="checkbox" checked={env.some(e => e.text === text)} onChange={() => toggleEnv(text, kind)} />
                    <span>{text}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <div className="row">
            <input type="text" value={envCustom.text} onChange={e => setEnvCustom(c => ({ ...c, text: e.target.value }))} placeholder="Autre idée…" />
          </div>
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn secondaire" disabled={!envCustom.text.trim()} onClick={() => { toggleEnv(envCustom.text.trim(), 'facile'); setEnvCustom({ text: '', kind: 'facile' }) }}>+ À rendre facile</button>
            <button className="btn secondaire" disabled={!envCustom.text.trim()} onClick={() => { toggleEnv(envCustom.text.trim(), 'difficile'); setEnvCustom({ text: '', kind: 'facile' }) }}>+ À rendre difficile</button>
          </div>
          {nav(env.length > 0)}
        </>
      )}

      {step === 4 && (
        <>
          <h1>Ton vote quotidien</h1>
          <p>Une seule petite action par jour qui prouve à ton cerveau que tu es elle. Tellement petite que tu ne peux pas échouer : 2 minutes max. On l'accroche à quelque chose que tu fais déjà.</p>
          <label className="q">Après…</label>
          <input type="text" value={anchor} onChange={e => setAnchor(e.target.value)} placeholder="mon café du matin" />
          <div className="chips" style={{ marginTop: 8 }}>{ANCRES.map(a => <button key={a} className="chip" onClick={() => setAnchor(a)}>{a}</button>)}</div>
          <label className="q">…je :</label>
          <input type="text" value={action} onChange={e => setAction(e.target.value)} placeholder="prépare mon en-cas de la journée" />
          {anchor && action && <div className="card sauge" style={{ marginTop: 16 }}><strong>Après {anchor}, je {action}.</strong><p className="small" style={{ margin: '6px 0 0' }}>Et juste après, tu te félicites : « Bien joué, c'est tout elle. » C'est cette émotion qui grave l'habitude.</p></div>}
          {nav(anchor.trim().length > 1 && action.trim().length > 1, first ? 'Mon terrain est prêt (+25)' : 'Mettre à jour')}
        </>
      )}
    </div>
  )
}
