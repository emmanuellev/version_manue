import { useState } from 'react'
import { APP_VERSION } from '../store'
import { Dots, Sun } from '../ui'
import type { Props } from './types'

// Intro : à qui s'adresse l'app, le principe, comment elle marche, ses règles, puis le prénom.
// En mode « revoir » (depuis le carnet), on saute la question du prénom.

function Slide({ i }: { i: number }) {
  if (i === 0) return (
    <>
      <div className="sun-wrap"><Sun eclats={10} /></div>
      <p className="tag">Bienvenue dans version_manue</p>
      <h1>Deviens la femme que tu choisis d'être.</h1>
      <p>Pas celle qu'on attend de toi. Pas celle que tu es devenue à force de t'adapter. <strong>Celle qui te ressemble.</strong></p>
      <p className="muted">Cette app est faite pour toi si tu sais très bien ce que les autres attendent de toi… mais que ce que tu veux, toi, est devenu flou.</p>
    </>
  )
  if (i === 1) return (
    <>
      <p className="tag">Le principe</p>
      <h1>On commence par qui tu deviens. Pas par l'objectif.</h1>
      <div className="flow">
        <div className="flow-step rose"><span className="flow-n">1</span><div><strong>Qui je choisis d'être</strong><br /><span className="small">« Je suis une femme qui prend soin de son énergie. »</span></div></div>
        <div className="flow-arrow">↓</div>
        <div className="flow-step sauge"><span className="flow-n">2</span><div><strong>Mes petites actions = des votes pour elle</strong><br /><span className="small">Je prépare mon en-cas. Je dis non. Je bouge 5 minutes.</span></div></div>
        <div className="flow-arrow">↓</div>
        <div className="flow-step soleil"><span className="flow-n">3</span><div><strong>Les résultats suivent</strong><br /><span className="small">Parce que c'est devenu normal pour toi, pas un effort.</span></div></div>
      </div>
      <p className="small muted">Ce principe s'appuie sur la recherche en psychologie des habitudes (James Clear, Wendy Wood, Hal Hershfield…).</p>
    </>
  )
  if (i === 2) return (
    <>
      <p className="tag">Comment ça marche</p>
      <h1>4 outils, et c'est tout.</h1>
      <div className="howto">
        <div><span className="howto-ico">🧭</span><div><strong>Le parcours</strong><br />4 étapes pour retrouver tes valeurs, démêler tes « je suis comme ça », créer ta future toi et préparer le terrain. 5 à 10 minutes chacune, à ton rythme.</div></div>
        <div><span className="howto-ico">🗳</span><div><strong>Tes votes du jour</strong><br />Chaque jour, tu notes ce que tu as fait comme elle. Chaque vote fait grandir ton soleil.</div></div>
        <div><span className="howto-ico">🌊</span><div><strong>Le bouton « J'ai une envie »</strong><br />Pour les moments critiques : tu l'ouvres avant de craquer, et je t'accompagne 2 minutes.</div></div>
        <div><span className="howto-ico">🧠</span><div><strong>L'onglet Cerveau</strong><br />10 clés courtes pour comprendre comment ton cerveau fabrique tes habitudes, et comment le reprogrammer.</div></div>
      </div>
    </>
  )
  return (
    <>
      <p className="tag">Les règles du jeu</p>
      <h1>Ici, c'est doux. Mais c'est franc.</h1>
      <div className="howto">
        <div><span className="howto-ico">💛</span><div><strong>La réponse est en toi.</strong> Je ne te dirai pas qui être. Je te pose les questions, tu trouves tes réponses.</div></div>
        <div><span className="howto-ico">✋</span><div><strong>« Je suis comme ça » n'est pas une excuse.</strong> Ce sont des automatismes, et ils se reprogramment. Je te le dirai gentiment, mais je te le dirai.</div></div>
        <div><span className="howto-ico">🌙</span><div><strong>Pas de série à perdre, pas de culpabilité.</strong> Rater un jour ne casse rien. Seule règle : jamais deux fois de suite.</div></div>
        <div><span className="howto-ico">🔒</span><div><strong>Tout reste sur ton téléphone.</strong> Rien n'est envoyé, personne ne lit ce que tu écris.</div></div>
      </div>
    </>
  )
}

const N = 4

export default function Onboarding({ update, go, state, replay }: Props & { replay?: boolean }) {
  const [i, setI] = useState(0)
  const [name, setName] = useState(state.name)
  const last = i === N

  return (
    <div className="fade-in" key={i} style={{ paddingTop: 12 }}>
      <div className="top">
        {i > 0 ? <button className="back" onClick={() => setI(i - 1)}>← Retour</button> : <span />}
        {!last && !replay && <button className="btn lien" onClick={() => setI(N)}>Passer</button>}
        {replay && <button className="btn lien" onClick={() => go({ name: 'home' })}>Fermer</button>}
      </div>
      <Dots n={replay ? N : N + 1} at={i} />
      {!last ? (
        <>
          <Slide i={i} />
          <div style={{ marginTop: 22 }}>
            {replay && i === N - 1
              ? <button className="btn" onClick={() => go({ name: 'home' })}>C'est clair, merci</button>
              : <button className="btn" onClick={() => setI(i + 1)}>{i === 0 ? 'Découvrir comment ça marche' : 'Continuer'}</button>}
          </div>
        </>
      ) : (
        <>
          <div className="sun-wrap"><Sun eclats={40} /></div>
          <h1>On commence ?</h1>
          <label className="q" htmlFor="prenom">Comment veux-tu que je t'appelle ?</label>
          <input id="prenom" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Ton prénom" autoFocus />
          <div className="card peche" style={{ marginTop: 16 }}>
            <strong>Ta première étape :</strong> sur l'accueil, je te montre par où commencer. Compte 5 minutes pour la première.
          </div>
          <button className="btn" disabled={!name.trim()} onClick={() => update(s => ({ ...s, name: name.trim(), onboarded: true, seenVersion: APP_VERSION, eclats: s.eclats + 5 }))}>
            C'est parti ☀
          </button>
        </>
      )}
    </div>
  )
}
