import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { DATA } from '../data'
import { useLayers, useScene, fx, clamp, easeInOut, easeOutCubic } from '../engine/hooks'
import { Label } from '../components/Chrome'

function Visual({ kind }: { kind: string }) {
  if (kind === 'chat')
    return (
      <div className="viz viz-chat">
        <i className="b1">Which districts are lagging on KPIs?</i>
        <i className="b2">12 of 38 districts — mostly health &amp; roads.</i>
        <i className="b1">Summarise this week.</i>
        <i className="b2 typing"><s /><s /><s /></i>
      </div>
    )
  if (kind === 'heat')
    return (
      <div className="viz viz-heat">
        {Array.from({ length: 48 }, (_, i) => (<s key={i} style={{ animationDelay: `${(i % 8) * 0.13 + Math.floor(i / 8) * 0.21}s` }} />))}
      </div>
    )
  return (
    <div className="viz viz-gauge">
      <svg viewBox="0 0 120 80">
        <path className="g-track" d="M10 70 A50 50 0 0 1 110 70" pathLength="1" />
        <path className="g-fill" d="M10 70 A50 50 0 0 1 110 70" pathLength="1" />
      </svg>
      <b>86</b>
      <small className="mono">velocity</small>
    </div>
  )
}

export default function Work() {
  const { back } = useLayers()
  const floor = useRef<HTMLDivElement>(null)
  const plane = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const deck = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const count = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLSpanElement>(null)

  useScene('work', (s, d) => {
    if (floor.current) floor.current.style.opacity = (easeOutCubic(clamp(s.enter * 1.5)) * Math.max(0, 1 - s.exit * 2)).toFixed(3)
    if (plane.current) plane.current.style.backgroundPosition = `0 ${(s.p * 900 + d.y * 0.05).toFixed(1)}px, 0 0`
    fx(head.current, s.enter, s.exit, 30)
    const e = easeOutCubic(clamp(s.enter * 1.5))
    const o = Math.max(0, 1 - s.exit * 2.4)
    if (deck.current) {
      deck.current.style.opacity = (clamp(s.enter * 2) * o).toFixed(3)
      deck.current.style.visibility = o < 0.005 || s.enter < 0.01 ? 'hidden' : 'visible'
      deck.current.style.transform = `translate3d(0,${((1 - e) * d.vh * 0.45).toFixed(1)}px,0) rotateY(${(-25 * (1 - e)).toFixed(2)}deg)`
    }
    const P = clamp(s.p * 3, 0, 3)
    const idx = Math.min(2, Math.floor(P))
    const frac = P - idx
    const Q = idx + (idx < 2 ? easeInOut(clamp((frac - 0.45) / 0.55)) : 0)
    cards.current.forEach((c, i) => {
      if (!c) return
      const dd = Q - i
      let z: number, y: number, rx = 0, op: number
      if (dd < 0) { z = dd * 300; y = dd * 0.032 * d.vh; op = Math.max(0, 1 + dd * 0.8) }
      else { z = dd * 900; y = -0.12 * dd * d.vh * 1; rx = 28 * dd; op = Math.max(0, 1 - 1.8 * dd) }
      c.style.transform = `translate3d(0,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg)`
      c.style.opacity = op.toFixed(3)
      c.style.visibility = op < 0.01 ? 'hidden' : 'visible'
      c.style.pointerEvents = Math.abs(dd) < 0.4 ? 'auto' : 'none'
      c.style.zIndex = String(10 - Math.round(Math.abs(dd) * 2) + (dd < 0 ? -1 : 0))
    })
    if (count.current) count.current.textContent = `0${Math.min(2, Math.round(Q)) + 1} / 03`
    if (bar.current) bar.current.style.transform = `scaleX(${clamp(s.p * 1.05).toFixed(3)})`
  })

  return (
    <section id="work" className="scene" style={{ height: '460vh' }}>
      <div className="pin"><div className="inner">
        <div className="work-head" ref={head}>
          <Label n="02">Selected work</Label>
          <div className="work-count"><span className="anton" ref={count}>01 / 03</span><span className="work-bar"><span ref={bar} /></span></div>
        </div>
        <div className="deck" ref={deck}>
          {DATA.projects.map((p, i) => (
            <div className="pcard" key={p.n} ref={(el) => { cards.current[i] = el }}>
              <div className="pc-l">
                <div className="mono pc-meta"><b>{p.n}</b> — {p.cat}</div>
                <h3 className="pc-name">{p.name}</h3>
                <p className="pc-desc">{p.desc}</p>
                <div className="pc-chips">{p.chips.map((c) => (<span key={c}>{c}</span>))}</div>
                <a className="pc-link" href={p.link} target="_blank" rel="noreferrer" data-cursor="Open">{p.linkLabel}</a>
              </div>
              <div className="pc-r"><Visual kind={p.visual} /></div>
            </div>
          ))}
        </div>
      </div></div>
      {back && createPortal(<div className="floor" ref={floor}><div className="floor-plane" ref={plane} /></div>, back)}
    </section>
  )
}
