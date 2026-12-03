import { useEffect, useState } from 'react'

export type Pile = 'moi' | 'appris' | 'pasmoi'

export interface Belief {
  id: string
  text: string
  exception: string
  origin: string
  without: string
  reframe: string
  date: string
}

export interface Step { id: string; text: string; done: boolean; date?: string }

export interface Goal {
  id: string
  title: string
  scores: { externe: number; introjecte: number; identifie: number; intrinseque: number }
  value?: string
  woop?: { outcome: string; obstacle: string; plan: string }
  recipe?: { anchor: string; action: string }
  log: { date: string; status: 'fait' | 'pas-aujourdhui' }[]
  date: string
}

export interface JournalEntry { id: string; date: string; prompt?: string; text: string }

export interface State {
  name: string
  onboarded: boolean
  eclats: number
  valueSort: Record<string, Pile>
  coreValues: string[]
  beliefs: Belief[]
  goals: Goal[]
  journal: JournalEntry[]
  card: { date: string; id: string; answered: boolean } | null
}

const KEY = 'version_manue:v1'

export const initialState: State = {
  name: '',
  onboarded: false,
  eclats: 0,
  valueSort: {},
  coreValues: [],
  beliefs: [],
  goals: [],
  journal: [],
  card: null,
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initialState, ...JSON.parse(raw) }
  } catch { /* stockage indisponible */ }
  return initialState
}

export function useStore() {
  const [state, setState] = useState<State>(load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  }, [state])
  const update = (fn: (s: State) => State) => setState(prev => fn(prev))
  const reset = () => setState(initialState)
  return { state, update, reset }
}

export const today = () => new Date().toISOString().slice(0, 10)
export const uid = () => Math.random().toString(36).slice(2, 10)

export const LEVELS = [
  { min: 0, name: 'Aube', text: "Tout commence par oser regarder." },
  { min: 40, name: 'Lever du jour', text: "Quelque chose de toi remonte à la surface." },
  { min: 100, name: 'Matin clair', text: "Tu commences à te reconnaître." },
  { min: 180, name: 'Zénith', text: "Tu choisis, au lieu de t'adapter." },
  { min: 300, name: 'Plein soleil', text: "Ta version prend toute sa place." },
  { min: 450, name: 'Rayonnante', text: "Tu n'as plus besoin de te faire petite." },
]

export function levelOf(eclats: number) {
  let i = 0
  LEVELS.forEach((l, idx) => { if (eclats >= l.min) i = idx })
  const next = LEVELS[i + 1]
  const progress = next ? (eclats - LEVELS[i].min) / (next.min - LEVELS[i].min) : 1
  return { index: i, level: LEVELS[i], next, progress }
}

export function concordance(g: Goal['scores']) {
  return g.identifie + g.intrinseque - g.externe - g.introjecte
}
