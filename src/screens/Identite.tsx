import { useState } from 'react'
import { VALUES } from '../data/content'
import { DOMAINS, PORTRAIT } from '../data/identite'
import { today } from '../store'
import { Dots, Scale, Top } from '../ui'
import type { Props } from './types'

// Identité future : James Clear (identity-based habits), Hal Hershfield (future self),
// Daphna Oyserman (identity-based motivation), Sheldon & Elliot (self-concordance).
export default function Identite({ state, update, go, reward }: Props) {
  const prev = state.identity
  const [step, setStep] = useState(0)
  const [domains, setDomains] = useState<string[]>(prev?.domains ?? [])
  const [vision, setVision] = useState(prev?.vision ?? '')
  const [portrait, setPortrait] = useState<Record<string, string>>(prev?.portrait ?? {})
  const [statements, setStatements] = useState<string[]>(prev?.statements.length ? prev.statements : [''])
  const [choice, setChoice] = useState(prev?.choice ?? { plaire: -1, envie: -1 })
  const [letter, setLetter] = useState(prev?.letter ?? '')
  const N = 6
  const core = VALUES.filter(v => state.coreValues.includes(v.id))
  const suggestions = DOMAINS.filter(d => domains.includes(d.id)).flatMap(d => d.ex)
  const filledPortrait = Object.values(portrait).filter(v => v.trim()).length
  const filledStatements = statements.filter(s => s.trim()).length

  const toggleDomain = (id: string) => setDomains(d => d.includes(id) ? d.filter(x => x !== id) : [...d, id])
  const setStatement = (i: number, v: string) => setStatements(s => s.map((x, j) => j === i ? v : x))
  const addSuggestion = (ex: string) => {
    const empty = statements.findIndex(s => !s.trim())
    if (empty >= 0) setStatement(empty, ex)
    else if (statements.length < 3) setStatements(s => [...s, ex])
  }

  const finish = () => {
    update(s => ({
      ...s,
      identity: { domains, vision, portrait, statements: statements.filter(x => x.trim()), choice, letter, date: today() },
    }))
    reward(prev ? 5 : 30, prev ? 'Ta future toi est mise à jour.' : 'Elle existe maintenant. Chaque action va être un vote pour elle.', !prev)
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
          <h1>Qui choisis-tu d'incarner ?</h1>
          <p>On ne réussit pas un objectif à la force du poignet. On devient la personne pour qui cet objectif est <strong>normal</strong>.</p>
          <p>« Perdre du gras », c'est un résultat. « Je suis une femme qui prend soin de son énergie », c'est une identité. Le résultat suit l'identité, jamais l'inverse.</p>
          <label className="q">Dans quels domaines veux-tu devenir elle ?</label>
          <div className="chips">
            {DOMAINS.map(d => <button key={d.id} className={`chip ${domains.includes(d.id) ? 'on' : ''}`} onClick={() => toggleDomain(d.id)}>{d.label}</button>)}
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>Conseil : commence par un ou deux domaines. Elle se construira petit à petit.</p>
          {nav(domains.length > 0)}
        </>
      )}

      {step === 1 && (
        <>
          <h1>Une journée ordinaire, dans un an</h1>
          <p>Pour ton cerveau, ta future toi est presque une inconnue. On va la rendre réelle.</p>
          <p>Ferme les yeux 30 secondes. Dans un an, tu es elle. Pas une version parfaite : une version qui te ressemble enfin. Décris une journée ordinaire. Ce qu'elle fait, ce qu'elle ressent dans son corps, comment elle se parle.</p>
          <textarea style={{ minHeight: 150 }} value={vision} onChange={e => setVision(e.target.value)} placeholder="Elle se réveille et…" />
          {nav(vision.trim().length > 10)}
        </>
      )}

      {step === 2 && (
        <>
          <h1>Elle, dans les moments qui comptent</h1>
          <p>C'est dans les petits moments que tout se joue. Remplis au moins deux réponses.</p>
          {PORTRAIT.map(p => (
            <div key={p.id}>
              <label className="q">{p.q}</label>
              <input type="text" value={portrait[p.id] ?? ''} onChange={e => setPortrait(x => ({ ...x, [p.id]: e.target.value }))} />
            </div>
          ))}
          {nav(filledPortrait >= 2)}
        </>
      )}

      {step === 3 && (
        <>
          <h1>Ses phrases d'identité</h1>
          <p>Une à trois phrases qui commencent par <strong>« Je suis une femme qui… »</strong>. Au présent, comme si c'était déjà vrai. Tu les reverras chaque jour.</p>
          {statements.map((st, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <input type="text" value={st} onChange={e => setStatement(i, e.target.value)} placeholder="Je suis une femme qui…" />
            </div>
          ))}
          {statements.length < 3 && <button className="btn lien" onClick={() => setStatements(s => [...s, ''])}>+ Ajouter une phrase</button>}
          {suggestions.length > 0 && (
            <>
              <p className="small muted" style={{ marginTop: 10, marginBottom: 6 }}>Des idées (touche pour ajouter, puis modifie à ta façon) :</p>
              <div className="chips">
                {suggestions.map(ex => <button key={ex} className="chip" onClick={() => addSuggestion(`Je suis une femme qui ${ex}.`)}>{ex}</button>)}
              </div>
            </>
          )}
          {core.length > 0 && <p className="small" style={{ marginTop: 12 }}>☀ Tes valeurs-soleil : {core.map(v => v.label).join(', ')}. Elle les incarne.</p>}
          {nav(filledStatements > 0)}
        </>
      )}

      {step === 4 && (
        <>
          <h1>Elle, tu la choisis pour qui ?</h1>
          <p>Question franche, parce que tu t'es beaucoup adaptée : cette version de toi, est-ce qu'elle vient de toi, ou de ce qu'on attend de toi ?</p>
          <div className="card" style={{ padding: 14 }}>
            <p style={{ fontWeight: 700, marginBottom: 4 }}>Je veux devenir elle pour plaire, être acceptée, ou parce qu'« il faudrait ».</p>
            <Scale value={choice.plaire} onChange={n => setChoice(c => ({ ...c, plaire: n }))} low="Pas du tout" high="Totalement" />
          </div>
          <div className="card" style={{ padding: 14 }}>
            <p style={{ fontWeight: 700, marginBottom: 4 }}>Je veux devenir elle parce que ça m'anime, que ça me ressemble.</p>
            <Scale value={choice.envie} onChange={n => setChoice(c => ({ ...c, envie: n }))} low="Pas du tout" high="Totalement" />
          </div>
          {choice.plaire >= 0 && choice.envie >= 0 && (
            <div className={`card ${choice.envie > choice.plaire ? 'soleil' : 'lilas'} fade-in`}>
              {choice.envie > choice.plaire
                ? <p style={{ margin: 0 }}><strong>Elle vient de toi.</strong> C'est ce qui fera tenir tes habitudes les jours sans motivation.</p>
                : <p style={{ margin: 0 }}><strong>Attention, ça sent l'adaptation.</strong> Tu peux continuer, mais reviens à tes phrases et garde seulement ce qui te fait vibrer, toi. Sinon, tu vas t'épuiser à jouer un rôle de plus.</p>}
            </div>
          )}
          {nav(choice.plaire >= 0 && choice.envie >= 0)}
        </>
      )}

      {step === 5 && (
        <>
          <h1>Elle t'écrit</h1>
          <p>Dernière étape, et la plus puissante. C'est ta future toi qui écrit à la toi d'aujourd'hui. Qu'est-ce qu'elle te dit ? De quoi te remercie-t-elle ? Qu'est-ce qu'elle te demande de faire cette semaine ?</p>
          <textarea style={{ minHeight: 170 }} value={letter} onChange={e => setLetter(e.target.value)} placeholder="Ma chère moi d'aujourd'hui, …" />
          <p className="small muted">Tu pourras la relire dans ton carnet, surtout les jours difficiles.</p>
          {nav(true, prev ? 'Mettre à jour' : 'Je choisis de devenir elle (+30)')}
        </>
      )}
    </div>
  )
}
