import { useState } from 'react'
import { today, uid } from '../store'
import { Dots, Top } from '../ui'
import type { Props } from './types'

// Inspiré de Byron Katie (The Work), Carol Dweck (Mindset) et Gabor Maté.
const EXEMPLES = [
  'Je suis comme ça, je ne sais pas dire non.',
  "Je suis comme ça, je ne finis jamais rien.",
  "Je suis comme ça, je ne suis pas créative.",
  'Je suis comme ça, je passe après les autres.',
  "Je suis comme ça, je stresse pour tout.",
]

function suggestReframe(text: string) {
  const t = text.trim().replace(/^je suis comme [çc]a[,:.!]?\s*/i, '').replace(/[.!]+$/, '')
  if (!t) return "Jusqu'ici, j'ai souvent… Et j'apprends à "
  return `Jusqu'ici, je me suis souvent dit « ${t} ». Et j'apprends à `
}

export default function Croyance({ state, update, go, reward }: Props) {
  const [step, setStep] = useState(0)
  const [b, setB] = useState({ text: '', vrai: '' as '' | 'oui' | 'non', exception: '', origin: '', without: '', reframe: '' })
  const set = (k: keyof typeof b) => (v: string) => setB(x => ({ ...x, [k]: v }))
  const N = 6

  const finish = () => {
    update(s => ({
      ...s,
      beliefs: [{ id: uid(), date: today(), text: b.text, exception: b.exception, origin: b.origin, without: b.without, reframe: b.reframe }, ...s.beliefs],
    }))
    reward(15, 'Une porte vient de s\'entrouvrir. Relis ta nouvelle phrase ce soir.', true)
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
          <h1>Le labo « je suis comme ça »</h1>
          <p>Je vais être franche avec toi : « je suis comme ça », c'est rarement une vérité. C'est une phrase que tu as beaucoup répétée, souvent parce qu'un jour elle t'a protégée.</p>
          <p>Ici, on ne la juge pas. On la regarde. Et on voit si elle a encore le droit de décider pour toi.</p>
          <label className="q">Ta phrase « je suis comme ça » :</label>
          <textarea value={b.text} onChange={e => set('text')(e.target.value)} placeholder="Je suis comme ça, je…" />
          <div className="chips" style={{ marginTop: 10 }}>
            {EXEMPLES.map(x => <button key={x} className="chip" onClick={() => set('text')(x)}>{x.replace('Je suis comme ça, ', '')}</button>)}
          </div>
          {nav(b.text.trim().length > 3)}
        </>
      )}

      {step === 1 && (
        <>
          <h2>« {b.text} »</h2>
          <p>Est-ce que c'est vrai à 100 %, tout le temps, dans toutes les situations, avec tout le monde ?</p>
          <div className="row">
            <button className={`btn ${b.vrai === 'oui' ? '' : 'secondaire'}`} onClick={() => set('vrai')('oui')}>Oui, toujours</button>
            <button className={`btn ${b.vrai === 'non' ? '' : 'secondaire'}`} onClick={() => set('vrai')('non')}>Pas toujours</button>
          </div>
          {b.vrai && (
            <div className="fade-in">
              <label className="q">{b.vrai === 'oui'
                ? "Vraiment toujours ? Cherche une seule fois, même minuscule, où ça n'a pas été le cas."
                : 'Raconte une fois où ça n\'a pas été vrai.'}</label>
              <textarea value={b.exception} onChange={e => set('exception')(e.target.value)} placeholder="Une fois, j'ai…" />
              {b.vrai === 'oui' && <p className="small muted">Une seule exception suffit à prouver que ce n'est pas « ta nature ». C'est une habitude.</p>}
            </div>
          )}
          {nav(!!b.vrai && b.exception.trim().length > 2)}
        </>
      )}

      {step === 2 && (
        <>
          <h2>D'où vient-elle ?</h2>
          <p>Personne ne naît « comme ça ». Qui t'a appris à être comme ça ? Et à quoi ça t'a servi, à l'époque ?</p>
          <p className="small muted">Exemple : « Chez moi, dire non créait des disputes. Être arrangeante, c'était ma façon de garder la paix. »</p>
          <textarea value={b.origin} onChange={e => set('origin')(e.target.value)} placeholder="Ça vient sûrement de… Ça m'a servi à…" />
          {nav(b.origin.trim().length > 2)}
        </>
      )}

      {step === 3 && (
        <>
          <h2>Ça t'a protégée.</h2>
          <p>Remercie cette phrase. Vraiment. Elle a fait son boulot. La question maintenant : <strong>est-ce qu'elle te protège encore, ou est-ce qu'elle te limite ?</strong></p>
          <label className="q">Qui serais-tu, aujourd'hui, si cette phrase n'existait pas dans ta tête ?</label>
          <textarea value={b.without} onChange={e => set('without')(e.target.value)} placeholder="Sans cette phrase, je…" />
          {nav(b.without.trim().length > 2)}
        </>
      )}

      {step === 4 && (
        <>
          <h2>On la réécrit.</h2>
          <p>Ton cerveau change toute ta vie. Ce que tu répètes devient ton chemin. Alors choisis une phrase plus juste — pas une phrase magique, une phrase vraie.</p>
          <textarea value={b.reframe} onChange={e => set('reframe')(e.target.value)} placeholder="Jusqu'ici, j'ai souvent… Et j'apprends à…" />
          {!b.reframe && <button className="btn lien" onClick={() => set('reframe')(suggestReframe(b.text))}>✨ M'aider à commencer</button>}
          {nav(b.reframe.trim().length > 8)}
        </>
      )}

      {step === 5 && (
        <>
          <h2>Avant / après</h2>
          <div className="card ciel"><span className="tag">Avant</span><p style={{ margin: 0, textDecoration: 'line-through' }}>{b.text}</p></div>
          <div className="card soleil"><span className="tag">Maintenant</span><h3 style={{ margin: 0 }}>{b.reframe}</h3></div>
          <p>Elle va revenir, l'ancienne phrase. C'est normal. Quand tu l'entends, dis-toi juste : « Tiens, revoilà mon vieux réflexe. » Et choisis la nouvelle.</p>
          {nav(true, 'Garder ma nouvelle phrase (+15 ☀)')}
        </>
      )}
    </div>
  )
}
