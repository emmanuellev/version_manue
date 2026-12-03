import { useState } from 'react'
import { Dots, Sun } from '../ui'
import type { Props } from './types'

const SLIDES = [
  {
    title: 'Tu t\'es tellement adaptée…',
    text: "…que tu ne sais plus très bien ce qui te ressemble. Tu sais ce qu'on attend de toi. Ce que tu veux, toi, c'est plus flou. Ce n'est pas un défaut : c'est une stratégie qui t'a longtemps protégée.",
  },
  {
    title: 'Tu vas choisir qui tu deviens.',
    text: "La réponse est en toi. Ici, tu crées ta future toi : celle que tu choisis d'incarner, pas celle qu'on attend de toi. Ensuite, chaque petite action devient un vote pour elle.",
  },
  {
    title: 'Et « je suis comme ça » ?',
    text: "Ce n'est pas ta nature, ce sont des automatismes. Et ton cerveau peut les reprogrammer. Tu vas comprendre comment, et je serai là dans les moments critiques. Pas de série à perdre, pas de culpabilité.",
  },
]

export default function Onboarding({ update }: Props) {
  const [i, setI] = useState(0)
  const [name, setName] = useState('')
  const last = i === SLIDES.length

  return (
    <div className="fade-in" key={i} style={{ paddingTop: 24 }}>
      <div className="sun-wrap"><Sun eclats={i * 20} /></div>
      <Dots n={SLIDES.length + 1} at={i} />
      {!last ? (
        <>
          <h1>{SLIDES[i].title}</h1>
          <p>{SLIDES[i].text}</p>
          <div style={{ marginTop: 24 }}>
            <button className="btn" onClick={() => setI(i + 1)}>Continuer</button>
          </div>
        </>
      ) : (
        <>
          <h1>On commence ?</h1>
          <label className="q" htmlFor="prenom">Comment veux-tu que je t'appelle ?</label>
          <input id="prenom" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Ton prénom" autoFocus />
          <p className="muted small" style={{ marginTop: 10 }}>Tout ce que tu écris reste sur ton téléphone. Rien n'est envoyé nulle part.</p>
          <div style={{ marginTop: 20 }}>
            <button className="btn" disabled={!name.trim()} onClick={() => update(s => ({ ...s, name: name.trim(), onboarded: true, eclats: s.eclats + 5 }))}>
              C'est parti ☀
            </button>
          </div>
        </>
      )}
    </div>
  )
}
