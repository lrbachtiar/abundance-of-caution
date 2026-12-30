import { useEffect, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { art } from './art'
import { resultCard } from './card'
import { fill, headline, initial, newPlayer, people, ranked, reducer, scams, shuffle, START, title, type Action, type Player, type State } from './game'
import { play, setSound, stopSound } from './sound'
import { Arrow, calm, Face, useShare } from './ui'
import { Work, WKEY } from './Workday'
import { open, type FirmId, type WState } from './work'

const KEY = 'caution-family-v1'
const money = (n: number) => `$${n.toLocaleString('en-AU')}`
const restore = (s: State): State => {
  try { const v = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as State | null; return v?.phase && Array.isArray(v.players) ? v : s } catch { return s }
}

const restoreWork = (): WState | null => {
  try { const v = JSON.parse(sessionStorage.getItem(WKEY) ?? 'null') as WState | null; return v?.stage && Array.isArray(v.picks) ? v : null } catch { return null }
}

export function App() {
  const [work, setWork] = useState(restoreWork), [round, setRound] = useState(0)
  const go = (id: FirmId | null) => { stopSound(); window.scrollTo(0, 0); setRound(round + 1); setWork(id && open(id, shuffle)); if (!id) try { sessionStorage.removeItem(WKEY) } catch { /* private mode */ } }
  const [s, send] = useReducer(reducer, initial, restore)
  const [sound, set] = useState(false)
  const main = useRef<HTMLElement>(null), first = useRef(true)
  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode */ } }, [s])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    stopSound(); window.scrollTo(0, 0); main.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [s.phase, s.turn, s.q])
  const toggle = () => { setSound(!sound); set(!sound); if (!sound) play('good') }
  return (
    <main ref={main} className={`app ${work ? 'at-work' : s.phase}`}>
      <button className="sound" onClick={toggle} aria-pressed={sound} aria-label="Sound">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor" />{sound ? <path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" /> : <path d="m16 9.500 5 5m0-5-5 5" />}</svg>
      </button>
      {work && <Work key={round} start={work} home={() => go(null)} again={() => go(work.firm)} />}
      {!work && s.phase === 'home' && <Home send={send} go={go} />}
      {s.phase === 'setup' && <Setup send={send} />}
      {s.phase === 'pass' && <Pass s={s} send={send} />}
      {s.phase === 'play' && <Play key={`${s.turn}-${s.q}`} s={s} send={send} />}
      {s.phase === 'results' && <Results s={s} send={send} />}
    </main>
  )
}
type P = { send: (a: Action) => void }

function Home({ send, go }: P & { go: (id: FirmId) => void }) {
  const jobs: [string, string, FirmId, string][] = [['The Shop', 'shop_calm', 'shop', '400 staff. One login.'], ['The Consultants', 'consultants', 'consult', 'Billable at all times.'], ['The Council', 'council', 'council', 'You are number 412.']]
  return <>
    <div className="hero">
      <div className="stage">
      <img className="bg" src={art.hero_bg} alt="An office worker slips behind a wet floor sign reading: Caution, incident in progress. A colleague keeps working." />
      {['blink', 'man', 'mug', 'papers'].map((n) => <img key={n} className={`layer ${n}`} src={art[`hero_${n}`]} alt="" />)}
      </div>
      <h1 tabIndex={-1}>An Abundance of Caution</h1>
    </div>
    <div className="pad">
      <h2>There has been an incident. Who’s in charge?</h2>
      <button className="tile family" onClick={() => send({ type: 'setup' })}>
        <img src={art.family} alt="" />
        <span><strong>The Family</strong><small>Pass the phone around. Find out who shouldn’t be on the internet.</small><b className="go">Play now</b></span>
      </button>
      <h2>Or survive a day at work</h2>
      <div className="soon">{jobs.map(([n, a, c, line]) => <button key={n} className={`tile ${c}`} onClick={() => go(c)}><img src={art[a]} alt="" /><strong>{n}</strong><small>{line}</small></button>)}</div>
      <p className="fine">No sign-up and no tracking. Nothing you do here leaves this device.</p>
    </div>
  </>
}

function Setup({ send }: P) {
  const [names, setNames] = useState<Record<string, string>>({})
  const [order, setOrder] = useState<string[]>([])
  const flip = (id: string) => setOrder((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]))
  const start = () => send({ type: 'start', players: order.map((id) => newPlayer(id, names[id] ?? '')) })
  return <div className="pad fill">
    <button className="back" onClick={() => send({ type: 'home' })}>Back</button>
    <h1 tabIndex={-1}>Who’s playing?</h1>
    <p>Tap everyone in the room. You can change their names.</p>
    <div className="cast">{people.map((p) => {
      const n = order.indexOf(p.id)
      return <div key={p.id} className={n >= 0 ? 'who on' : 'who'}>
        <button onClick={() => flip(p.id)} aria-pressed={n >= 0} aria-label={`${p.name}${p.id === 'kyle' ? ', works in IT' : ''}`}>
          <img src={art[p.id]} alt="" />{n >= 0 && <i aria-hidden="true">{n + 1}</i>}{n < 0 && <strong>{p.name}</strong>}
        </button>
        {n >= 0 && <input aria-label={`Name for ${p.name}`} maxLength={14} autoComplete="off" placeholder={p.name} value={names[p.id] ?? p.name} onChange={(e) => setNames({ ...names, [p.id]: e.target.value })} />}
      </div>
    })}</div>
    <button className="big" disabled={!order.length} onClick={start}>{order.length ? `Start with ${order.length} ${order.length === 1 ? 'player' : 'players'}` : 'Pick at least one'}</button>
  </div>
}

function Pass({ s, send }: P & { s: State }) {
  const p = s.players[s.turn], solo = s.players.length === 1
  return <div className="pad fill centre">
    <div className="ring"><Face id={p.id} size={190} /></div>
    <h1 tabIndex={-1}>{solo ? `You’re up, ${p.name}` : `Pass the phone to ${p.name}`}</h1>
    <p>{solo ? 'Five messages. Do what you’d really do.' : 'Everyone else: no helping, no sighing.'}</p>
    <button className="big" onClick={() => send({ type: 'ready' })}>I’m {p.name}</button>
  </div>
}

function Count({ to, from }: { to: number; from: number }) {
  const [v, set] = useState(from)
  useEffect(() => {
    if (from === to || calm()) { set(to); return }
    let id = 0; const t0 = performance.now()
    const step = (t: number) => { const k = Math.max(0, Math.min(1, (t - t0 - 400) / 1500)); set(Math.round(from + (to - from) * k)); if (k < 1) id = requestAnimationFrame(step) }
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id)
  }, [from, to])
  return <strong className={to < from ? 'loss' : ''}>{money(v)}</strong>
}

function Play({ s, send }: P & { s: State }) {
  const p = s.players[s.turn], m = scams[s.q], t = (x: string) => fill(x, p.id)
  const [ready, setReady] = useState(() => calm() || s.picked !== null)
  const out = useRef<HTMLDivElement>(null)
  useEffect(() => { if (ready) { if (s.picked === null) play('buzz'); return } const id = setTimeout(() => setReady(true), 1300); return () => clearTimeout(id) }, [ready]) // eslint-disable-line
  const c = s.picked === null ? null : m.choices[s.picked]
  const pick = (i: number) => { send({ type: 'pick', choice: i }); const x = m.choices[i]; play(x.sound === 'hold' ? 'hold' : x.safe ? 'good' : x.cost ? 'register' : 'buzz') }
  useEffect(() => { if (c) { out.current?.focus({ preventScroll: true }); out.current?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }) } }, [c])
  const last = s.q === scams.length - 1, more = s.turn < s.players.length - 1
  return <>
    <header><Face id={p.id} size={40} /><strong>{p.name}</strong><span className="dots" role="img" aria-label={`Message ${s.q + 1} of ${scams.length}`}>{scams.map((x, i) => <i key={x.id} className={i < s.q ? 'done' : i === s.q ? 'now' : ''} />)}</span></header>
    <div className="pad fill">
      <Message kind={m.kind} from={t(m.from)} note={m.note} ready={ready}>{t(m.message)}</Message>
      {ready && !c && <div className="choices">{p.orders[s.q].map((i) => <button key={i} onClick={() => pick(i)}><span>{t(m.choices[i].text)}</span><Arrow /></button>)}</div>}
      {c && <div className={`outcome ${c.safe ? 'safe' : 'oops'}`} ref={out} tabIndex={-1}>
        {c.safe && <div className="confetti" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} style={{ '--i': i - 3 } as CSSProperties} />)}</div>}
        <p className="chose">You chose: {t(c.text)}</p>
        <h2>{t(c.outcome)}</h2>
        <p className="tip"><strong>{c.safe ? 'Good call.' : 'Next time:'}</strong> {m.tip}</p>
        <button className="big" onClick={() => send({ type: 'next' })}>{!last ? 'Next message' : more ? 'Done. Pass it on.' : 'See the results'}</button>
      </div>}
    </div>
    <footer><span>{p.name}’s savings</span><Count to={p.savings} from={p.savings + (c?.cost ?? 0)} /></footer>
  </>
}

function Message({ kind, from, note, ready, children }: { kind: string; from: string; note?: string; ready: boolean; children: ReactNode }) {
  const label = { text: 'Text from', call: 'Phone call from', popup: 'On your computer', video: 'Video call' }[kind]
  return <section className={`msg ${kind}`}>
    {kind === 'video' && <div className="cam"><img src={art.grandson} alt={`${from}, looking worried`} /></div>}
    {kind === 'call' && <span className="phone" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M6.600 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25 11.400 11.400 0 0 0 3.600.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.570a1 1 0 0 1-.25 1Z" fill="currentColor" /></svg></span>}
    <h1 tabIndex={-1}><small>{label}</small>{from}</h1>
    {ready ? <p className="body">{children}</p> : <p className="typing" aria-label="Message arriving"><i /><i /><i /></p>}
    {ready && note && <p className="note">{note}</p>}
  </section>
}

function Results({ s, send }: P & { s: State }) {
  const list = ranked(s.players), n = list.length
  const [shown, setShown] = useState(calm() ? n : 0)
  useEffect(() => { if (shown < n) { const id = setTimeout(() => setShown(shown + 1), shown ? 1100 : 700); return () => clearTimeout(id) } play('horn') }, [shown, n])
  const { share, ready, note } = useShare(() => resultCard(s.players, art.family, art), `${headline(list)}.`)
  return <div className="pad fill">
    <img className="room" src={art.family} alt="" />
    <h1 tabIndex={-1}>{shown >= n ? headline(list) : 'The results are being reviewed'}</h1>
    <ol className="board">{list.map((p: Player, i) => <li key={p.id} className={n - i <= shown ? (i === 0 ? 'in top' : 'in') : ''} aria-hidden={n - i > shown}>
      <Face id={p.id} /><div><strong>{p.name}</strong><span>{title(p.score)}</span><span>{p.savings < START ? `Lost ${money(START - p.savings)}` : 'Lost nothing'}</span></div><b>{p.score}/{scams.length}</b></li>)}</ol>
    {shown >= n && <div className="after">
      <button className="big" disabled={!ready} onClick={share}>Share the results</button>
      <p role="status">{note}</p>
      <section><h2>Do this before you put the phone down</h2><p>Agree on a family code word. If someone asks for money, ask for the word. Don’t text it to each other.</p></section>
      <section><h2>If it has really happened</h2><p>Ring your bank first, on the number on your card. Then report it:</p>
        <ul><li>Australia: <a href="https://www.scamwatch.gov.au" target="_blank" rel="noreferrer">Scamwatch</a></li><li>New Zealand: <a href="https://netsafe.org.nz/report" target="_blank" rel="noreferrer">Netsafe</a> or <a href="tel:0508638723">0508 638 723</a></li></ul>
        <p>It happens to smart people every day. Tell someone.</p></section>
      <button className="plain" onClick={() => send({ type: 'setup' })}>Play again</button><button className="plain" onClick={() => send({ type: 'home' })}>Home</button>
    </div>}
  </div>
}
