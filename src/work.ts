import data from './work.json'
export type Kind = 'safe' | 'lax' | 'strict'
export type Option = { kind: Kind; text: string; outcome: string; damage?: number; rule?: string }
export type Scene = { time: string; face: string; from: string; subject: string; body: string; choices: Option[]; tip: string }
export type End = 'breached' | 'locked' | 'nothing'
export type Firm = { name: string; room: string; chaos: string; role: string; why: string; meter: string; words: string[]; scenes: Scene[]; endings: Record<End, { title: string; line: string; statement: string; art: string }> }
export type FirmId = 'shop' | 'consult' | 'council'
export const firms = data.firms as unknown as Record<FirmId, Firm>
export const { training, kevin } = data
/** Mandatory training interrupts after this many scenes. */
export const TRAINING_AT = 4
export const SAFE_TO_WIN = 6

export type WState = { firm: FirmId; stage: 'intro' | 'scene' | 'training' | 'end'; q: number; picks: number[]; orders: number[][]; answered: boolean }
export type WAction = { type: 'pick'; choice: number } | { type: 'next' } | { type: 'begin' }
export const open = (firm: FirmId, order: (n: number) => number[]): WState => ({ firm, stage: 'intro', q: 0, picks: [], orders: firms[firm].scenes.map((s) => order(s.choices.length)), answered: false })
export function wreduce(s: WState, a: WAction): WState {
  if (a.type === 'begin') return s.stage === 'intro' ? { ...s, stage: 'scene' } : s
  if (a.type === 'pick') return s.stage === 'scene' && !s.answered ? { ...s, picks: [...s.picks, a.choice], answered: true } : s
  if (s.stage === 'training') return { ...s, stage: 'scene' }
  if (s.stage !== 'scene' || !s.answered) return s
  const q = s.q + 1
  if (q >= firms[s.firm].scenes.length) return { ...s, stage: 'end' }
  return { ...s, q, answered: false, stage: q === TRAINING_AT ? 'training' : 'scene' }
}

const clamp = (n: number) => Math.max(0, Math.min(100, n))
const word = (w: string[], pct: number) => w[Math.min(w.length - 1, Math.floor((pct / 100) * w.length))]
export const dollars = (n: number) => (n >= 1e6 ? `$${(n / 1e6).toFixed(1)}m` : `$${n.toLocaleString('en-AU')}`)
export function tally(s: WState) {
  const f = firms[s.firm], got = s.picks.map((p, i) => f.scenes[i].choices[p]), n = (k: Kind) => got.filter((c) => c.kind === k).length
  const safe = n('safe'), lax = n('lax'), strict = n('strict'), damage = got.reduce((t, c) => t + (c.damage ?? 0), 0)
  const morale = clamp(66 + safe * 3 - lax * 7 - strict * 11), lockdown = clamp(6 + strict * 14), special = clamp(8 + safe * 4 + lax * 12 + strict * 9)
  const total = f.scenes.reduce((t, x) => t + Math.max(...x.choices.map((c) => c.damage ?? 0)), 0)
  const end: End = safe >= SAFE_TO_WIN ? 'nothing' : strict > lax ? 'locked' : 'breached'
  return {
    safe, lax, strict, damage, end, chaos: lax + strict >= 3, rules: got.flatMap((c) => (c.rule ? [c.rule] : [])),
    meters: [
      { name: 'Damage', value: dollars(damage), pct: clamp((damage / total) * 100), tone: 'red' },
      { name: 'Morale', value: word(['Noted', 'Low', 'Adequate', 'Suspiciously high'], morale), pct: morale, tone: 'green' },
      { name: 'Lockdown', value: word(['Relaxed', 'Firm', 'Severe', 'Total'], lockdown), pct: lockdown, tone: 'blue' },
      { name: f.meter, value: word(f.words, special), pct: special, tone: 'orange' },
    ],
  }
}
