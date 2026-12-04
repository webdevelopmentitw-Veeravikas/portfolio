import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { DATA } from '../data'
import { useLayers, useScene, fx, marks, clamp, easeOutCubic, smoothstep } from '../engine/hooks'
import { Label } from '../components/Chrome'
import Odometer, { type OdometerHandle } from '../components/Odometer'
import TiltCard from '../components/TiltCard'

export default function About() {
  const { back } = useLayers()
  const shade = useRef<HTMLDivElement>(null)
  const lab = useRef<HTMLDivElement>(null)
  const man = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const words = useRef<(HTMLSpanElement | null)[]>([])
  const odo = useRef<(OdometerHandle | null)[]>([])
  const mk = marks(DATA.manifesto)

  useScene('about', (s) => {
    const o = Math.max(0, 1 - s.exit * 2.4)
    if (shade.current) {
      const e = easeOutCubic(clamp(s.enter * 1.4))
      shade.current.style.opacity = (e * Math.max(0, 1 - s.exit * 1.8)).toFixed(3)
      shade.current.style.transform = `translate3d(${((1 - e) * -8).toFixed(2)}vw,0,0)`
    }
    fx(lab.current, s.enter, s.exit, 24)
    const n = mk.length
    words.current.forEach((w, i) => {
      if (!w) return
      const start = (i / n) * 0.62
      const r = clamp((s.p * 1.25 - 0.04 - start) / 0.2) * easeOutCubic(clamp(s.enter * 1.6))
      w.style.opacity = (0.1 + 0.9 * r).toFixed(3)
      w.style.transform = `translate3d(0,${((1 - r) * 0.25).toFixed(3)}em,0)`
      w.style.filter = r >= 0.999 ? 'none' : `blur(${((1 - r) * 4).toFixed(2)}px)`
    })
    if (man.current) { man.current.style.opacity = o.toFixed(3); man.current.style.visibility = o < 0.005 ? 'hidden' : 'visible' }
    cards.current.forEach((c, i) => { fx(c, s.enter, s.exit, 60, i * 0.18) })
    DATA.stats.forEach((st, i) => {
      const v = st.value * smoothstep(0.12 + i * 0.05, 0.62 + i * 0.05, s.p)
      odo.current[i]?.set(v)
    })
  })

  return (
    <section id="about" className="scene" style={{ height: '280vh' }}>
      <div className="pin"><div className="inner">
        <div className="about-col">
          <div ref={lab}><Label n="01">About me</Label></div>
          <div className="manifesto" ref={man}>
            {mk.map((m, i) => (
              <span key={i} className={'mw' + (m.k ? ' kw' : '')} ref={(el) => { words.current[i] = el }}>{m.w}{' '}</span>
            ))}
          </div>
          <div className="stats">
            {DATA.stats.map((st, i) => (
              <div key={st.label} className="stat-wrap" ref={(el) => { cards.current[i] = el }}>
                <TiltCard className="stat">
                  <div className="stat-n">
                    <Odometer digits={st.digits} ref={(h) => { odo.current[i] = h }} />
                    <span className="stat-suf">{st.suffix}</span>
                  </div>
                  <div className="mono stat-l">{st.label}</div>
                </TiltCard>
              </div>
            ))}
          </div>
        </div>
      </div></div>
      {back && createPortal(<div className="about-shade" ref={shade} />, back)}
    </section>
  )
}
