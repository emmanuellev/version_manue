import { useState } from 'react'
import { VALUES } from '../data/content'
import { concordance, today, uid, type Goal } from '../store'
import { Dots, Scale, Top } from '../ui'
import type { Props } from './types'

// Test de la vraie envie : basé sur la self-concordance (Sheldon & Elliot, 1999)
// et le continuum de motivation de la théorie de l'autodétermination (Deci & Ryan).
const QUESTIONS: { key: keyof Goal['scores']; text: string }[] = [
  { key: 'externe', text: "…parce que quelqu'un l'attend de moi, ou pour être approuvée." },
  { key: 'introjecte', text: "…parce que je me sentirais coupable, honteuse ou « nulle » si je ne le faisais pas." },
  { key: 'identifie', text: "…parce que c'est vraiment important pour moi, même si ce n'est pas toujours agréable." },
  { key: 'intrinseque', text: "…parce que ça m'anime, que j'y prends du plaisir rien qu'à l'idée." },
]

function verdict(score: number) {
  if (score >= 3) return { titre: 'Cet objectif te ressemble ☀', texte: "Il vient de toi. C'est le genre d'objectif qui tient dans la durée, parce que tu n'as pas besoin de te forcer en permanence.", couleur: 'soleil' }
  if (score >= -2) return { titre: 'Mi-toi, mi-« il faudrait »', texte: "Il y a de la vraie envie là-dedans, mais aussi pas mal de pression. Essaie de le reformuler pour garder ce qui t'anime et lâcher ce qui vient des autres.", couleur: 'peche' }
  return { titre: 'Honnêtement ? Ça sent l\'adaptation.', texte: "Cet objectif semble surtout venir des attentes des autres ou de la culpabilité. Tu peux le garder, mais tu vas t'épuiser. Qu'est-ce que TOI tu veux, derrière ?", couleur: 'lilas' }
}

export default function Objectif({ state, update, go, reward }: Props) {
  const [step, setStep] = useState(0)
  const [title, setTitle] = useState('')
  const [scores, setScores] = useState<Goal['scores']>({ externe: -1, introjecte: -1, identifie: -1, intrinseque: -1 })
  const [value, setValue] = useState<string | undefined>()
  const allRated = Object.values(scores).every(v => v >= 0)
  const score = concordance(scores)
  const v = verdict(score)
  const coreValues = VALUES.filter(x => state.coreValues.includes(x.id))

  const save = (thenPlan: boolean) => {
    const id = uid()
    update(s => ({ ...s, goals: [{ id, title: title.trim(), scores, value, log: [], date: today() }, ...s.goals] }))
    reward(15, 'Tu as regardé ton objectif en face. Peu de gens le font.')
    go(thenPlan ? { name: 'woop', goalId: id } : { name: 'carnet' })
  }

  return (
    <div className="fade-in" key={step}>
      <Top onBack={() => step ? setStep(step - 1) : go({ name: 'parcours' })} eclats={state.eclats} />
      <Dots n={4} at={step} />

      {step === 0 && (
        <>
          <h1>Le test de la vraie envie</h1>
          <p>Avant de foncer, on vérifie une chose : cet objectif, il est pour qui ?</p>
          <p className="muted small">Les études sont claires : un objectif qui vient de toi est mieux tenu, et rend plus heureuse quand tu l'atteins. Un objectif « pour faire bien » s'abandonne… et on s'en veut.</p>
          <label className="q">Ton objectif (même flou) :</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex : reprendre le sport, changer de job, écrire…" />
          <div style={{ marginTop: 18 }}><button className="btn" disabled={title.trim().length < 3} onClick={() => setStep(1)}>Tester cet objectif</button></div>
        </>
      )}

      {step === 1 && (
        <>
          <h2>« {title} »</h2>
          <p>Je veux atteindre cet objectif…</p>
          {QUESTIONS.map(q => (
            <div key={q.key} className="card" style={{ padding: 14 }}>
              <p style={{ fontWeight: 700, marginBottom: 4 }}>{q.text}</p>
              <Scale value={scores[q.key]} onChange={n => setScores(s => ({ ...s, [q.key]: n }))} low="Pas du tout" high="Totalement" />
            </div>
          ))}
          <button className="btn" disabled={!allRated} onClick={() => setStep(2)}>Voir le résultat</button>
        </>
      )}

      {step === 2 && (
        <>
          <h2>Ta jauge de vraie envie</h2>
          <div className="jauge"><i style={{ left: `${((score + 8) / 16) * 100}%` }} /></div>
          <div className="scale-legend"><span>« Il faudrait »</span><span>« J'en ai envie »</span></div>
          <div className={`card ${v.couleur}`} style={{ marginTop: 16 }}>
            <h3>{v.titre}</h3>
            <p style={{ margin: 0 }}>{v.texte}</p>
          </div>
          {score < 3 && (
            <button className="btn secondaire" onClick={() => { setStep(0); setScores({ externe: -1, introjecte: -1, identifie: -1, intrinseque: -1 }) }}>Reformuler mon objectif</button>
          )}
          <div style={{ marginTop: 10 }}><button className="btn" onClick={() => setStep(3)}>Continuer avec celui-ci</button></div>
        </>
      )}

      {step === 3 && (
        <>
          <h2>Il sert quelle valeur-soleil ?</h2>
          {coreValues.length ? (
            <>
              <p>Un objectif relié à une de tes valeurs a du sens même les jours difficiles.</p>
              <div className="chips" style={{ marginBottom: 16 }}>
                {coreValues.map(x => <button key={x.id} className={`chip ${value === x.id ? 'on' : ''}`} onClick={() => setValue(value === x.id ? undefined : x.id)}>{x.label}</button>)}
              </div>
              {!value && <p className="small muted">Si aucune ne colle… c'est une info précieuse. Peut-être que cet objectif n'est pas vraiment le tien.</p>}
            </>
          ) : <p className="muted">Fais le tri des valeurs (étape 1) pour relier tes objectifs à ce qui compte pour toi.</p>}
          <div className="stack">
            <button className="btn" onClick={() => save(true)}>Passer à l'action (+15 ☀)</button>
            <button className="btn secondaire" onClick={() => save(false)}>Juste le garder dans mon carnet</button>
          </div>
        </>
      )}
    </div>
  )
}
