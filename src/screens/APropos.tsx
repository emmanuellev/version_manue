import { useState } from 'react'
import { SOURCES } from '../data/content'
import { APP_VERSION } from '../store'
import { InstallGuide, detectPlatform } from '../install'
import { Top } from '../ui'
import type { Props } from './types'

export default function APropos({ go, reset }: Props & { reset: () => void }) {
  const [sure, setSure] = useState(false)
  return (
    <div className="fade-in">
      <Top onBack={() => go({ name: 'carnet' })} />
      <h1>À propos</h1>
      <div className="card peche">
        <h3>Pourquoi cette app</h3>
        <p>Pour toi qui t'es tellement adaptée que tu ne sais plus ce qui te ressemble. Ici, pas de méthode miracle ni de série à tenir. Juste deux convictions :</p>
        <p style={{ fontWeight: 700 }}>La réponse est en toi.<br />Et « je suis comme ça » n'est pas une fatalité.</p>
        <p className="small" style={{ margin: 0 }}>Les jours où tu reviens comptent. Ceux où tu n'es pas là, on ne les compte pas.</p>
      </div>

      <h2>Sur quoi on s'appuie</h2>
      <p className="muted small">Chaque exercice s'inspire de travaux reconnus en psychologie.</p>
      {SOURCES.map(s => (
        <div key={s.who} className="entry">
          <div className="d">{s.who}</div>
          <div style={{ fontWeight: 700 }}>{s.what}</div>
          <div className="small">{s.why}</div>
        </div>
      ))}

      <div className="card ciel">
        <h3>Important</h3>
        <p className="small" style={{ margin: 0 }}>Cette app est un outil d'accompagnement personnel. Elle ne remplace pas un suivi médical ou psychologique. Si tu traverses une période très difficile, parles-en à un·e professionnel·le. En France : 3114 (numéro national de prévention du suicide, 24h/24).</p>
      </div>

      <div className="card install">
        <h3>Installer l'app sur ton téléphone</h3>
        <InstallGuide platform={detectPlatform()} />
      </div>

      <div className="card">
        <h3>Tes données</h3>
        <p className="small muted">Version {APP_VERSION}</p>
        <p className="small">Tout reste sur ton téléphone. Rien n'est envoyé.</p>
        {sure ? (
          <div className="row">
            <button className="btn secondaire" onClick={() => setSure(false)}>Annuler</button>
            <button className="btn" onClick={() => { reset(); go({ name: 'home' }) }}>Oui, tout effacer</button>
          </div>
        ) : <button className="btn secondaire" onClick={() => setSure(true)}>Tout effacer</button>}
      </div>
    </div>
  )
}
