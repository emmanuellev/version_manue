import { useEffect, useState } from 'react'
import { useStore } from './store'
import { Confetti } from './ui'
import APropos from './screens/APropos'
import Carnet from './screens/Carnet'
import Croyance from './screens/Croyance'
import Home from './screens/Home'
import Identite from './screens/Identite'
import Terrain from './screens/Terrain'
import Sos from './screens/Sos'
import Comprendre from './screens/Comprendre'
import Onboarding from './screens/Onboarding'
import Parcours from './screens/Parcours'
import Valeurs from './screens/Valeurs'
import type { Props, Screen } from './screens/types'

const TABS: { name: 'home' | 'parcours' | 'comprendre' | 'carnet'; label: string; ico: string }[] = [
  { name: 'home', label: "Aujourd'hui", ico: '☀' },
  { name: 'parcours', label: 'Parcours', ico: '🧭' },
  { name: 'comprendre', label: 'Cerveau', ico: '🧠' },
  { name: 'carnet', label: 'Carnet', ico: '📖' },
]

export default function App() {
  const { state, update, reset } = useStore()
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const [toast, setToast] = useState<{ id: number; msg: string; confetti: boolean } | null>(null)

  useEffect(() => { window.scrollTo(0, 0) }, [screen])

  const reward: Props['reward'] = (points, msg, confetti = false) => {
    update(s => ({ ...s, eclats: s.eclats + points }))
    setToast({ id: Date.now(), msg: `+${points} 🗳 · ${msg}`, confetti })
  }
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2900)
    return () => clearTimeout(t)
  }, [toast])

  const props: Props = { state, update, go: setScreen, reward }

  if (!state.onboarded) return <div className="app"><Onboarding {...props} /></div>

  let body
  switch (screen.name) {
    case 'home': body = <Home {...props} />; break
    case 'parcours': body = <Parcours {...props} />; break
    case 'carnet': body = <Carnet {...props} />; break
    case 'valeurs': body = <Valeurs {...props} />; break
    case 'croyance': body = <Croyance {...props} />; break
    case 'identite': body = <Identite {...props} />; break
    case 'terrain': body = <Terrain {...props} />; break
    case 'sos': body = <Sos {...props} />; break
    case 'comprendre': body = <Comprendre {...props} />; break
    case 'apropos': body = <APropos {...props} reset={reset} />; break
    case 'intro': return <div className="app"><Onboarding {...props} replay /></div>
  }

  return (
    <div className="app">
      {body}
      {toast && <div className="toast" key={toast.id}>{toast.msg}</div>}
      {toast?.confetti && <Confetti seed={toast.id} />}
      {screen.name !== 'sos' && <nav className="nav">
        {TABS.map(t => (
          <button key={t.name} className={screen.name === t.name ? 'on' : ''} onClick={() => setScreen({ name: t.name } as Screen)}>
            <span className="ico">{t.ico}</span>{t.label}
          </button>
        ))}
      </nav>}
    </div>
  )
}
