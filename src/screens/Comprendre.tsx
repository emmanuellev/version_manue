import { useState } from 'react'
import { LESSONS } from '../data/identite'
import type { Props } from './types'

export default function Comprendre({ state, update, reward }: Props) {
  const [open, setOpen] = useState<string | null>(null)
  const read = state.lessonsRead

  const toggle = (id: string) => {
    setOpen(o => o === id ? null : id)
    if (!read.includes(id)) {
      update(s => ({ ...s, lessonsRead: [...s.lessonsRead, id] }))
      reward(3, 'Une clé de plus pour comprendre ton cerveau.')
    }
  }

  return (
    <div className="fade-in">
      <h1>Hacker ton cerveau</h1>
      <p>Pas de magie : juste comprendre comment ton cerveau fabrique tes habitudes, pour arrêter de te battre contre lui et commencer à l'utiliser.</p>
      <p className="small muted">{read.length} / {LESSONS.length} clés découvertes</p>
      {LESSONS.map((l, i) => (
        <div key={l.id} className={`card ${l.couleur}`}>
          <button className="lesson-head" onClick={() => toggle(l.id)} aria-expanded={open === l.id}>
            <span className="num-small">{read.includes(l.id) ? '✔' : i + 1}</span>
            <span style={{ flex: 1 }}>{l.titre}</span>
            <span aria-hidden>{open === l.id ? '−' : '+'}</span>
          </button>
          {open === l.id && (
            <div className="fade-in" style={{ marginTop: 12 }}>
              <p><strong>Ce qui se passe</strong><br />{l.ce}</p>
              <div className="hack"><strong>Le hack</strong><br />{l.hack}</div>
              <p className="small muted" style={{ margin: '10px 0 0' }}>📚 {l.source}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
