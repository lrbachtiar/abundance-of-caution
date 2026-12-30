// Every sound is generated here, so there are no audio files to license or download.
let ctx: AudioContext | null = null
let on = false
let live: { stop: (t?: number) => void }[] = []
export const setSound = (v: boolean) => { on = v; if (v) { ctx ??= new AudioContext(); void ctx.resume() } else stopSound() }
export const stopSound = () => { live.forEach((n) => { try { n.stop() } catch { /* already stopped */ } }); live = [] }
function tone(f: number, at: number, len: number, vol = 0.12, type: OscillatorType = 'sine', to = f) {
  if (!ctx) return
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.02); live.push(o)
}
export type Sound = 'buzz' | 'register' | 'horn' | 'hold' | 'good' | 'lock'
export function play(name: Sound) {
  if (!on || !ctx) return
  stopSound()
  if (name === 'buzz') { for (const t of [0, 0.22]) tone(150, t, 0.15, 0.1, 'square'); navigator.vibrate?.([120, 80, 120]) }
  if (name === 'good') { tone(660, 0, 0.12); tone(880, 0.1, 0.22) }
  if (name === 'lock') { tone(190, 0, 0.07, 0.16, 'square', 90); tone(120, 0.13, 0.16, 0.18, 'square', 60) }
  if (name === 'register') { tone(1700, 0, 0.25, 0.1, 'triangle'); tone(2200, 0.08, 0.3, 0.08, 'triangle'); tone(520, 0.45, 0.7, 0.12, 'triangle', 210) }
  if (name === 'horn') { tone(392, 0, 0.18, 0.1, 'sawtooth', 385); tone(494, 0.22, 0.95, 0.12, 'sawtooth', 415) }
  if (name === 'hold') {
    // Eight bars of waiting. It stops just before the good bit.
    const tune = [659, 587, 523, 587, 659, 784, 659, 523, 587, 523, 440, 523, 587, 659, 698, 740, 784, 831]
    const bass = [131, 110, 147, 98, 131]
    tune.forEach((f, i) => tone(f, i * 0.32, 0.36, 0.07, 'triangle'))
    bass.forEach((f, i) => { tone(f, i * 1.28, 0.6, 0.12); tone(f * 1.5, i * 1.28 + 0.64, 0.5, 0.08) })
  }
}
