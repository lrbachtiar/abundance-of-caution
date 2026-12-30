import { useEffect, useReducer, useRef, useState } from 'react'
import { art } from './art'
import { workCard } from './card'
import { play } from './sound'
import { Arrow, calm, Face, useShare } from './ui'
import { firms, kevin, tally, training, wreduce, type WState } from './work'

export const WKEY = 'caution-work-v1'
export function Work({ start, home, again }: { start: WState; home: () => void; again: () => void }) {
  const [s, send] = useReducer(wreduce, start)
  const box = useRef<HTMLDivElement>(null), f = firms[s.firm], t = tally(s)
  useEffect(() => { try { sessionStorage.setItem(WKEY, JSON.stringify(s)) } catch { /* private mode */ } }, [s])
  useEffect(() => { window.scrollTo(0, 0); box.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true }) }, [s.stage, s.q])
  useEffect(() => { [f.chaos, 'kevin', ...f.scenes.map((x) => x.face), ...Object.values(f.endings).map((e) => e.art)].forEach((n) => { new Image().src = art[n] }) }, [f])
  const scene = f.scenes[s.q]
  if (s.stage === 'end') return <div ref={box} className={`work ${s.firm} end`}><End s={s} home={home} again={again} /></div>
  return <div ref={box} className={`work ${s.firm}${t.chaos ? ' chaos' : ''}`}>
    <header><button className="home" onClick={home} aria-label="Home"><svg aria-hidden="true" width="11" height="18" viewBox="0 0 9 16"><path d="M7.500 1.500 1.500 8l6 6.500" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" /></svg></button><strong>{f.name}</strong><span className="clock">{s.stage === 'intro' ? '8:59am' : s.stage === 'training' ? '12:30pm' : scene.time}</span></header>
    {t.rules.length > 0 && <div className="rules">{t.rules.length > 3 && <p>{t.rules.length - 3} earlier {t.rules.length === 4 ? 'notice remains' : 'notices remain'} in force.</p>}{t.rules.slice(-3).map((r) => <p key={r}>{r}</p>)}</div>}
    <div className="roombox"><img src={art[t.chaos ? f.chaos : f.room]} alt={t.chaos ? `${f.name}, now in chaos` : `${f.name}, calm for now`} key={String(t.chaos)} />{t.chaos && <i className="postit" aria-hidden="true">Password:<br />Password25<br />(secret)</i>}</div>
    <div className="pad fill over">
      {s.stage === 'intro' && <section className="card"><p className="soft">Your role</p><h1 tabIndex={-1}>{f.role}</h1><p>{f.why}</p><p>Do nothing and you’ll be hacked. Lock down everything and nobody can work. Good luck.</p><button className="big" onClick={() => send({ type: 'begin' })}>Start my shift</button></section>}
      {s.stage === 'training' && <Training done={() => send({ type: 'next' })} />}
      {s.stage === 'scene' && <Scene key={s.q} s={s} send={send} chaos={t.chaos} />}
    </div>
    <footer className="meters">{t.meters.map((m) => <div key={m.name}><span>{m.name}</span><strong>{m.value}</strong><i><b className={m.tone} style={{ width: `${Math.max(2, m.pct)}%` }} /></i></div>)}</footer>
  </div>
}

function Scene({ s, send, chaos }: { s: WState; send: (a: { type: 'pick'; choice: number } | { type: 'next' }) => void; chaos: boolean }) {
  const f = firms[s.firm], m = f.scenes[s.q], c = s.answered ? m.choices[s.picks[s.q]] : null, out = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!s.answered) play('buzz') }, []) // eslint-disable-line
  useEffect(() => { if (c) { out.current?.focus({ preventScroll: true }); out.current?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }) } }, [c])
  const pick = (i: number) => { send({ type: 'pick', choice: i }); const k = m.choices[i].kind; play(k === 'safe' ? 'good' : k === 'lax' ? 'register' : 'lock') }
  const gossip = chaos && s.q % 2 === 1 ? kevin[((s.q - 1) / 2) % kevin.length] : null
  return <>
    <section className="card mail"><div className="who2"><Face id={m.face} size={46} /><p>{m.from}</p></div><h1 tabIndex={-1}>{m.subject}</h1>{!c && <p className="body">{m.body}</p>}</section>
    {!c && <div className="choices">{s.orders[s.q].map((i) => <button key={i} onClick={() => pick(i)}><span>{m.choices[i].text}</span><Arrow /></button>)}</div>}
    {gossip && !c && <aside className="kev"><Face id="kevin" size={38} /><p><strong>Kevin</strong> to everyone<br />{gossip}</p></aside>}
    {c && <div className={`outcome ${c.kind === 'safe' ? 'safe' : 'oops'}`} ref={out} tabIndex={-1}>
      <p className="chose">You chose: {c.text}</p><h2>{c.outcome}</h2><p className="tip"><strong>In real life:</strong> {m.tip}</p>
      <button className="big" onClick={() => send({ type: 'next' })}>{s.q === f.scenes.length - 1 ? 'See my performance review' : 'Carry on'}</button></div>}
  </>
}

function Training({ done }: { done: () => void }) {
  const [i, set] = useState(0), last = i === training.length - 1
  return <section className="card course"><div className="bar"><strong>Mandatory training</strong><span>{last ? 'Complete' : `Slide ${i === 3 ? 1 : i + 1} of 214`}</span></div>
    <h1 tabIndex={-1} className="hush">Mandatory training</h1><p className="slide" aria-live="polite">{training[i]}</p>
    <button className="big" onClick={() => (last ? done() : set(i + 1))}>{last ? 'Return to the incident' : 'Next slide'}</button><p className="soft">This cannot be skipped. The incident is continuing without you.</p></section>
}

function End({ s, home, again }: { s: WState; home: () => void; again: () => void }) {
  const f = firms[s.firm], t = tally(s), e = f.endings[t.end]
  const { share, ready, note } = useShare(() => workCard(f, t, art), `I am now ${e.title} at ${f.name}.`)
  useEffect(() => { play(t.end === 'nothing' ? 'horn' : t.end === 'locked' ? 'lock' : 'register') }, []) // eslint-disable-line
  const hint = { breached: 'You mostly let things slide. Try being a little more careful.', locked: 'You mostly locked things down. Try something people can live with.', nothing: 'This was the good ending. Good security looks like nothing happening.' }[t.end]
  return <div className="pad fill">
    <p className="soft">{f.name}: performance review</p>
    <p className="promo">{t.end === 'nothing' ? 'You have been found to be' : 'You have been promoted to'}</p>
    <h1 tabIndex={-1}>{e.title}</h1><p className="line">{e.line}</p>
    <img className="prize" src={art[e.art]} alt={{ goat: 'A goat in a suit, holding a box of personal items', padlock: 'A worried worker beside a giant padlock', trophy: 'A small trophy reading: Meets some expectations' }[e.art]} />
    <dl>{t.meters.map((m) => <div key={m.name}><dt>{m.name}</dt><dd>{m.value}</dd></div>)}<div><dt>Final public statement</dt><dd>{e.statement}</dd></div><div><dt>Sensible decisions</dt><dd>{t.safe} of {f.scenes.length}</dd></div></dl>
    <button className="big" disabled={!ready} onClick={share}>Share my review</button><p role="status">{note}</p>
    <p>{hint}</p>
    <details><summary>What you should actually do</summary><ul>{f.scenes.map((x) => <li key={x.subject}>{x.tip}</li>)}</ul></details>
    <button className="plain" onClick={again}>Try again</button><button className="plain" onClick={home}>Pick somewhere else</button>
  </div>
}
