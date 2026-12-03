import type { State } from '../store'

export type Screen =
  | { name: 'home' }
  | { name: 'parcours' }
  | { name: 'comprendre' }
  | { name: 'carnet' }
  | { name: 'valeurs' }
  | { name: 'croyance' }
  | { name: 'identite' }
  | { name: 'terrain' }
  | { name: 'sos' }
  | { name: 'apropos' }
  | { name: 'intro' }

export interface Props {
  state: State
  update: (fn: (s: State) => State) => void
  go: (s: Screen) => void
  reward: (points: number, message: string, confetti?: boolean) => void
}
