import data from './family.json'

export type Choice = { text: string; cost: number; outcome: string; safe?: boolean; sound?: string }
export type Scam = { id: string; kind: string; from: string; message: string; note?: string; choices: Choice[]; tip: string }
export type Person = { id: string; name: string; parent: string; kid: string; helper: string }
export type Player = { id: string; name: string; score: number; savings: number; orders: number[][] }
export type Phase = 'home' | 'setup' | 'pass' | 'play' | 'results'
export type State = { phase: Phase; players: Player[]; turn: number; q: number; picked: number | null }

export const scams = data.scams as Scam[]
export const START = data.startingSavings
export const people: Person[] = [
  { id: 'nan', name: 'Nan', parent: 'Mum', kid: 'grandson', helper: 'Kyle' },
  { id: 'pop', name: 'Pop', parent: 'Dad', kid: 'grandson', helper: 'Kyle' },
  { id: 'mum', name: 'Mum', parent: 'Mum', kid: 'son', helper: 'Kyle' },
  { id: 'dad', name: 'Dad', parent: 'Dad', kid: 'son', helper: 'Kyle' },
  { id: 'deb', name: 'Aunty Deb', parent: 'Mum', kid: 'nephew', helper: 'Kyle' },
  { id: 'kyle', name: 'Kyle', parent: 'Dad', kid: 'nephew', helper: 'Nan' },
]
export const initial: State = { phase: 'home', players: [], turn: 0, q: 0, picked: null }

export const fill = (t: string, id: string) => {
  const p = people.find((x) => x.id === id) ?? people[0]
  return t.replace(/\{(parent|kid|helper)\}/g, (_, k: 'parent' | 'kid' | 'helper') => p[k])
}
export const shuffle = (n: number, rnd = Math.random) => {
  const a = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
export const newPlayer = (id: string, name: string, rnd = Math.random): Player => ({
  id, name: name.trim().slice(0, 14) || people.find((p) => p.id === id)!.name, score: 0, savings: START,
  orders: scams.map((s) => shuffle(s.choices.length, rnd)),
})
export const title = (s: number) => (s >= 5 ? 'Head of Security' : s >= 3 ? 'Trusted With the Wi-Fi Password' : s >= 1 ? 'Supervised Internet Use' : 'Works in IT')
export const ranked = (ps: Player[]) => [...ps].sort((a, b) => b.score - a.score || b.savings - a.savings)
export const headline = (ps: Player[]) => {
  const top = ps.filter((p) => p.score === scams.length)
  if (!top.length) return 'The position of Head of Security remains vacant'
  if (top.length === 1) return `${top[0].name} is now Head of Security`
  if (top.length === 2) return `${top[0].name} and ${top[1].name} are joint Heads of Security`
  return 'There are now too many Heads of Security'
}

export type Action = { type: 'home' | 'setup' | 'ready' | 'next' } | { type: 'start'; players: Player[] } | { type: 'pick'; choice: number }
export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'home': return initial
    case 'setup': return { ...initial, phase: 'setup' }
    case 'start': return a.players.length ? { phase: 'pass', players: a.players, turn: 0, q: 0, picked: null } : s
    case 'ready': return s.phase === 'pass' ? { ...s, phase: 'play' } : s
    case 'pick': {
      if (s.phase !== 'play' || s.picked !== null) return s
      const c = scams[s.q].choices[a.choice]
      const players = s.players.map((p, i) => (i === s.turn ? { ...p, score: p.score + (c.safe ? 1 : 0), savings: p.savings - c.cost } : p))
      return { ...s, players, picked: a.choice }
    }
    case 'next':
      if (s.phase !== 'play' || s.picked === null) return s
      if (s.q + 1 < scams.length) return { ...s, q: s.q + 1, picked: null }
      if (s.turn + 1 < s.players.length) return { ...s, phase: 'pass', turn: s.turn + 1, q: 0, picked: null }
      return { ...s, phase: 'results', picked: null }
  }
}
