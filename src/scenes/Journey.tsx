import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { DATA } from '../data'
import { useLayers, useScene, fx, clamp, easeOutCubic, smoothstep, lerp } from '../engine/hooks'
import { Label } from '../components/Chrome'
import Odometer, { type OdometerHandle } from '../components/Odometer'

export default function Journey() {
  const { back } = useLayers()
  const yearEl = useRef<HTMLDivElement>(null)
  const odo = useRef<OdometerHandle>(null)
  const lab = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const line = useRef<SVGLineElement>(null)
  const items = useRef<(HTMLDivElement | null)[]>([])
  const N = DATA.journey.length

  useScene('journey', (s) => {
    if (yearEl.current) {
      const o = clamp(s.vis * 1.3)
      yearEl.current.style.opacity = o.toFixed(3)
      yearEl.current.style.transform = `translate3d(0,${((1 - easeOutCubic(clamp(s.enter * 1.5))) * 8).toFixed(2)}vh,0)`
    }
    odo.current?.set(lerp(DATA.journeyYears[0], DATA.journeyYears[1], smoothstep(0.08, 0.85, s.p)))
    fx(lab.current, s.enter, s.exit, 24)
    fx(title.current, s.enter, s.exit, 40, 0.1)
    const draw = clamp((s.p - 0.08) / 0.62)
    if (line.current) line.current.style.strokeDashoffset = String(1 - draw)
    items.current.forEach((it, k) => {
      if (!it) return
      // k=0 is newest (top); the line draws bottom-up so the bottom item is first
      const order = N - 1 - k
      const at = (order + 0.2) / N
      const r = easeOutCubic(clamp((draw - at * 0.9) / 0.22))
      const o = r * Math.max(0, 1 - s.exit * 2.4)
      it.style.opacity = o.toFixed(3)
      it.style.visibility = o < 0.005 ? 'hidden' : 'visible'
      it.style.transform = `perspective(900px) rotateY(${(-55 * (1 - r)).toFixed(2)}deg) translate3d(0,${((1 - r) * 40).toFixed(1)}px,0)`
      it.classList.toggle('active', r > 0.85)
    })
  })

  return (
    <section id="journey" className="scene" style={{ height: '240vh' }}>
      <div className="pin"><div className="inner">
        <div className="journey-col">
          <div ref={lab}><Label n="03">Journey</Label></div>
          <h2 className="h2" ref={title}>LEARNING<br /><em>OUT LOUD.</em></h2>
          <div className="timeline">
            <div className="tl-track" />
            <svg className="tl-line" viewBox="0 0 2 100" preserveAspectRatio="none">
              <line ref={line} x1="1" y1="100" x2="1" y2="0" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
            </svg>
            {DATA.journey.map((j, k) => (
              <div className="tl-item" key={j.year} ref={(el) => { items.current[k] = el }}>
                <span className="tl-node" />
                <div className="mono tl-year">{j.year}</div>
                <div className="tl-title">{j.title}</div>
                <div className="tl-org">{j.org}</div>
              </div>
            ))}
          </div>
        </div>
      </div></div>
      {back && createPortal(<div className="bigyear" ref={yearEl}><Odometer digits={4} ref={odo} /></div>, back)}
    </section>
  )
}
