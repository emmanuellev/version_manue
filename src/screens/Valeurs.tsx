import { useState } from 'react'
import { VALUES } from '../data/content'
import type { Pile } from '../store'
import { Top } from '../ui'
import type { Props } from './types'

type Phase = 'intro' | 'tri' | 'bilan' | 'choix'

export default function Valeurs({ state, update, go, reward }: Props) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [sort, setSort] = useState<Record<string, Pile>>({})
  const [leaving, setLeaving] = useState<Pile | null>(null)
  const [picked, setPicked] = useState<string[]>([])

  const i = Object.keys(sort).length
  const current = VALUES[i]
  const nextOne = VALUES[i + 1]

  const choose = (pile: Pile) => {
    if (leaving || !current) return
    setLeaving(pile)
    setTimeout(() => {
      const nextSort = { ...sort, [current.id]: pile }
      setSort(nextSort)
      setLeaving(null)
      if (Object.keys(nextSort).length === VALUES.length) setPhase('bilan')
    }, 280)
  }

  const undo = () => {
    const keys = Object.keys(sort)
    if (!keys.length) return
    const copy = { ...sort }
    delete copy[keys[keys.length - 1]]
    setSort(copy)
  }

  const of = (p: Pile) => VALUES.filter(v => sort[v.id] === p)

  if (phase === 'intro') return (
    <div className="fade-in">
      <Top onBack={() => go({ name: 'parcours' })} eclats={state.eclats} />
      <h1>Le tri des valeurs</h1>
      <p>Je vais te montrer {VALUES.length} cartes. Pour chacune, réponds avec ton ventre, pas avec ta tête :</p>
      <div className="card soleil"><strong>☀ C'est moi</strong> : ça me parle vraiment, ça m'anime.</div>
      <div className="card lilas"><strong>🎀 On me l'a appris</strong> : c'est important… mais surtout parce qu'on m'a dit que ça l'était.</div>
      <div className="card ciel"><strong>☁ Pas moi</strong> : ça ne me fait pas grand-chose.</div>
      <p className="muted small">La pile du milieu, c'est la plus précieuse. C'est là que se cache ton adaptation. Sois honnête : personne ne regarde.</p>
      <button className="btn" onClick={() => setPhase('tri')}>Je commence le tri</button>
    </div>
  )

  if (phase === 'tri') return (
    <div className="fade-in">
      <Top onBack={() => setPhase('intro')} eclats={state.eclats} />
      <p className="muted small" style={{ textAlign: 'center', margin: 0 }}>Carte {Math.min(i + 1, VALUES.length)} / {VALUES.length}</p>
      <div className="bar"><span style={{ width: `${(i / VALUES.length) * 100}%` }} /></div>
      <div className="deck">
        {nextOne && <div className="vcard sous" key={nextOne.id + 'b'}><h2>{nextOne.label}</h2></div>}
        {current && (
          <div className={`vcard ${leaving ? 'part-' + leaving : ''}`} key={current.id}>
            <h2>{current.label}</h2>
            <p className="muted" style={{ margin: 0 }}>{current.hint}</p>
          </div>
        )}
      </div>
      <div className="piles">
        <button className="pile-btn pasmoi" onClick={() => choose('pasmoi')}><span className="e">☁</span>Pas moi</button>
        <button className="pile-btn appris" onClick={() => choose('appris')}><span className="e">🎀</span>On me l'a appris</button>
        <button className="pile-btn moi" onClick={() => choose('moi')}><span className="e">☀</span>C'est moi</button>
      </div>
      {i > 0 && <div style={{ textAlign: 'center' }}><button className="btn lien" onClick={undo}>↶ Revenir à la carte d'avant</button></div>}
    </div>
  )

  if (phase === 'bilan') {
    const appris = of('appris')
    const moi = of('moi')
    return (
      <div className="fade-in">
        <Top eclats={state.eclats} />
        <h1>Regarde ça…</h1>
        <div className="card lilas">
          <span className="tag">🎀 On te l'a appris · {appris.length}</span>
          {appris.length ? (
            <>
              <div className="chips" style={{ margin: '6px 0 12px' }}>{appris.map(v => <span key={v.id} className="chip">{v.label}</span>)}</div>
              <p style={{ margin: 0 }}>Ces valeurs t'ont sûrement aidée à être aimée, acceptée, tranquille. Tu n'as pas à les jeter. Mais tu n'as plus à leur obéir sans réfléchir.</p>
            </>
          ) : <p style={{ margin: 0 }}>Aucune ? Soit tu es déjà très claire, soit c'est trop tôt pour les voir. Les deux sont ok. Tu pourras refaire le tri.</p>}
        </div>
        <div className="card soleil">
          <span className="tag">☀ C'est toi · {moi.length}</span>
          <div className="chips" style={{ marginTop: 6 }}>{moi.map(v => <span key={v.id} className="chip">{v.label}</span>)}</div>
        </div>
        {moi.length ? (
          <button className="btn" onClick={() => setPhase('choix')}>Choisir mes valeurs-soleil</button>
        ) : (
          <>
            <p>Rien dans « c'est moi » ? Ça arrive quand on s'est beaucoup adaptée. Ce n'est pas grave : refais le tri en allant plus vite, au feeling.</p>
            <button className="btn" onClick={() => { setSort({}); setPhase('tri') }}>Refaire le tri</button>
          </>
        )}
      </div>
    )
  }

  const moi = of('moi')
  const toggle = (id: string) => setPicked(p => p.includes(id) ? p.filter(x => x !== id) : p.length < 5 ? [...p, id] : p)
  const finish = () => {
    const first = state.coreValues.length === 0
    update(s => ({ ...s, valueSort: sort, coreValues: picked }))
    reward(first ? 20 : 5, 'Tes valeurs-soleil sont posées. Ta future toi va se construire dessus.', true)
    go({ name: 'home' })
  }
  return (
    <div className="fade-in">
      <Top onBack={() => setPhase('bilan')} eclats={state.eclats} />
      <h1>Tes valeurs-soleil</h1>
      <p>Parmi celles-ci, garde <strong>3 à 5</strong> sans lesquelles tu ne serais plus vraiment toi.</p>
      <div className="chips" style={{ marginBottom: 20 }}>
        {moi.map(v => <button key={v.id} className={`chip ${picked.includes(v.id) ? 'on' : ''}`} onClick={() => toggle(v.id)}>{v.label}</button>)}
      </div>
      <p className="muted small">{picked.length} / 5 choisies</p>
      <button className="btn" disabled={picked.length < Math.min(3, moi.length)} onClick={finish}>Ce sont les miennes (+20)</button>
    </div>
  )
}
