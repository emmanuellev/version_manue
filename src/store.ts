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

export interface Identity {
  domains: string[]
  vision: string
  portrait: Record<string, string>
  statements: string[]
  choice: { plaire: number; envie: number }
  letter: string
  date: string
}

export interface Plan { id: string; moment: string; response: string }
export interface EnvItem { id: string; text: string; kind: 'facile' | 'difficile'; done: boolean }
export interface Vote { id: string; date: string; text: string; source: 'mini' | 'sos' | 'libre' }
export interface SosEntry {
  id: string
  date: string
  envie: string
  avant: number
  besoin: string
  outcome: 'vote' | 'craque'
  note: string
}

export interface State {
  name: string
  onboarded: boolean
  eclats: number // affiché comme « votes pour elle »
  valueSort: Record<string, Pile>
  coreValues: string[]
  beliefs: Belief[]
  identity: Identity | null
  plans: Plan[]
  environment: EnvItem[]
  recipe: { anchor: string; action: string } | null
  miniLog: { date: string; status: 'fait' | 'pas-aujourdhui' }[]
  votes: Vote[]
  sos: SosEntry[]
  journal: { id: string; date: string; prompt?: string; text: string }[]
  card: { date: string; id: string; answered: boolean } | null
  lessonsRead: string[]
  seenVersion?: string
}

const KEY = 'version_manue:v1'

/** À changer à chaque mise à jour visible : déclenche la carte « Nouveautés ». */
export const APP_VERSION = '0.4'
export const WHATS_NEW = [
  'Un bouton pour installer l\'app sur ton téléphone, avec les étapes pour iPhone et Android.',
  'Une intro qui explique enfin comment marche l\'app.',
  'Un guide « Par où commencer » sur l\'accueil.',
  'Ta future moi : qui tu choisis d\'incarner.',
  'Le bouton « J\'ai une envie » pour les moments critiques.',
  'L\'onglet Cerveau : 10 clés pour comprendre tes habitudes.',
]

export const initialState: State = {
  name: '',
  onboarded: false,
  eclats: 0,
  valueSort: {},
  coreValues: [],
  beliefs: [],
  identity: null,
  plans: [],
  environment: [],
  recipe: null,
  miniLog: [],
  votes: [],
  sos: [],
  journal: [],
  card: null,
  lessonsRead: [],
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

export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const uid = () => Math.random().toString(36).slice(2, 10)

export const LEVELS = [
  { min: 0, name: 'Aube', text: 'Tu commences à la voir.' },
  { min: 40, name: 'Lever du jour', text: 'Tes premiers votes pour elle.' },
  { min: 100, name: 'Matin clair', text: 'Elle devient familière.' },
  { min: 200, name: 'Zénith', text: 'Tu agis comme elle sans y penser.' },
  { min: 350, name: 'Plein soleil', text: 'Elle et toi, ça se confond.' },
  { min: 550, name: 'Rayonnante', text: "Ce n'est plus un effort. C'est qui tu es." },
]

export function levelOf(points: number) {
  let i = 0
  LEVELS.forEach((l, idx) => { if (points >= l.min) i = idx })
  const next = LEVELS[i + 1]
  const progress = next ? (points - LEVELS[i].min) / (next.min - LEVELS[i].min) : 1
  return { index: i, level: LEVELS[i], next, progress }
}

/** Phrase d'identité du jour : on fait tourner ses phrases, une par jour. */
export function statementOfDay(s: State) {
  const list = s.identity?.statements.filter(Boolean) ?? []
  if (!list.length) return ''
  const n = Math.floor(Date.now() / 86400000)
  return list[n % list.length]
}
