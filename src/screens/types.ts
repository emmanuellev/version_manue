import type { State } from '../store'

export type Screen =
  | { name: 'home' }
  | { name: 'parcours' }
  | { name: 'carnet' }
  | { name: 'valeurs' }
  | { name: 'croyance' }
  | { name: 'objectif' }
  | { name: 'woop'; goalId: string }
  | { name: 'apropos' }

export interface Props {
  state: State
  update: (fn: (s: State) => State) => void
  go: (s: Screen) => void
  reward: (points: number, message: string, confetti?: boolean) => void
}
