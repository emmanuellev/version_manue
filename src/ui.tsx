import { useMemo } from 'react'

export function Sun({ eclats, size = 190 }: { eclats: number; size?: number }) {
  // Le soleil grandit avec tes éclats : plus de rayons, plus longs. Jamais il ne rétrécit.
  const rays = Math.min(24, 6 + Math.floor(eclats / 15))
  const len = Math.min(34, 12 + eclats / 12)
  const core = Math.min(48, 34 + eclats / 30)
  const lines = Array.from({ length: rays }, (_, i) => {
    const a = (i / rays) * Math.PI * 2
    const r1 = core + 10
    const r2 = r1 + len * (i % 2 ? 0.7 : 1)
    return { x1: 100 + Math.cos(a) * r1, y1: 100 + Math.sin(a) * r1, x2: 100 + Math.cos(a) * r2, y2: 100 + Math.sin(a) * r2 }
  })
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label="Ton soleil">
      <circle cx="100" cy="100" r={core + 30} fill="#FCE3A6" opacity=".45" />
      <g stroke="#C8643B" strokeWidth="5" strokeLinecap="round">
        {lines.map((l, i) => <line key={i} {...l} />)}
      </g>
      <g className="sun-core">
        <circle cx="100" cy="100" r={core} fill="#F2B84B" />
        <circle cx="86" cy="94" r="3.5" fill="#8A3E22" />
        <circle cx="114" cy="94" r="3.5" fill="#8A3E22" />
        <path d="M86 108 q14 12 28 0" fill="none" stroke="#8A3E22" strokeWidth="4" strokeLinecap="round" />
        <circle cx="78" cy="106" r="5" fill="#F4A98C" opacity=".7" />
        <circle cx="122" cy="106" r="5" fill="#F4A98C" opacity=".7" />
      </g>
    </svg>
  )
}

export function Confetti({ seed }: { seed: number }) {
  const bits = useMemo(() => {
    const colors = ['#C8643B', '#F2B84B', '#F8D3C0', '#F4C7C3', '#CFE0C3', '#CFE3EA', '#E3D5EA']
    return Array.from({ length: 60 }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.6,
      color: colors[i % colors.length],
      dur: 1.6 + Math.random() * 1.2,
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed])
  return (
    <div className="confetti" aria-hidden>
      {bits.map((b, i) => (
        <i key={i} style={{ left: `${b.left}%`, background: b.color, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` }} />
      ))}
    </div>
  )
}

export function Dots({ n, at }: { n: number; at: number }) {
  return <div className="dots">{Array.from({ length: n }, (_, i) => <i key={i} className={i === at ? 'on' : ''} />)}</div>
}

export function Scale({ value, onChange, low, high }: { value: number; onChange: (v: number) => void; low: string; high: string }) {
  return (
    <>
      <div className="scale">
        {[0, 1, 2, 3, 4].map(v => (
          <button key={v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{v}</button>
        ))}
      </div>
      <div className="scale-legend"><span>{low}</span><span>{high}</span></div>
    </>
  )
}

export function Top({ onBack, eclats, label = '← Retour' }: { onBack?: () => void; eclats?: number; label?: string }) {
  return (
    <div className="top">
      {onBack ? <button className="back" onClick={onBack}>{label}</button> : <span />}
      {eclats !== undefined && <span className="eclats-pill">☀ {eclats} éclats</span>}
    </div>
  )
}
