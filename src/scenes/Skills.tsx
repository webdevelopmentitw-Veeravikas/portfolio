import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { DATA } from '../data'
import { useLayers, useScene, fx, clamp, mouse } from '../engine/hooks'
import { Label } from '../components/Chrome'

const N = DATA.skills.length
const PTS = Array.from({ length: N }, (_, i) => {
  const y = 1 - (i / (N - 1)) * 2
  const r = Math.sqrt(1 - y * y)
  const th = i * Math.PI * (3 - Math.sqrt(5))
  return { x: Math.cos(th) * r, y, z: Math.sin(th) * r }
})

export default function Skills() {
  const { back, front } = useLayers()
  const backs = useRef<(HTMLDivElement | null)[]>([])
  const fronts = useRef<(HTMLDivElement | null)[]>([])
  const bl = useRef<HTMLDivElement>(null)
  const fl = useRef<HTMLDivElement>(null)
  const lab = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const tape = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const wref = useRef(0)
  useEffect(() => { wref.current = 0 }, [])

  useScene('skills', (s, d) => {
    const o = clamp(s.vis) * Math.max(0, 1 - s.exit * 2.4)
    for (const l of [bl.current, fl.current]) if (l) { l.style.opacity = o.toFixed(3); l.style.visibility = o < 0.005 ? 'hidden' : 'visible' }
    fx(lab.current, s.enter, s.exit, 24)
    fx(title.current, s.enter, s.exit, 40, 0.1)
    fx(tape.current, s.enter, s.exit, 80, 0.2)
    if (o >= 0.005) {
      const mobile = d.vw < 820
      const R = mobile ? Math.min(d.vw * 0.36, d.vh * 0.3) : Math.min(d.vw * 0.27, d.vh * 0.46)
      const cx = d.vw * 0.5, cy = d.vh * (mobile ? 0.42 : 0.5)
      const ang = d.time * 0.18 + d.y * 0.0025 * 5 / 5 * 5 + mouse.sx * 0.6
      const tilt = -0.28 + mouse.sy * 0.12
      const ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(tilt), st = Math.sin(tilt)
      PTS.forEach((p, i) => {
        const x1 = p.x * ca + p.z * sa
        const z1 = -p.x * sa + p.z * ca
        const y2 = p.y * ct - z1 * st
        const z2 = p.y * st + z1 * ct
        const X = cx + x1 * R, Y = cy + y2 * R * 0.78
        const sc = 0.78 + 0.34 * ((z2 + 1) / 2)
        const tf = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) translate(-50%,-50%) scale(${sc.toFixed(3)})`
        const b = backs.current[i], f = fronts.current[i]
        if (z2 < 0) {
          if (b) { b.style.display = 'block'; b.style.transform = tf; b.style.opacity = (0.5 + 0.4 * (z2 + 1)).toFixed(2) }
          if (f) f.style.display = 'none'
        } else {
          if (f) { f.style.display = 'block'; f.style.transform = tf }
          if (b) b.style.display = 'none'
        }
      })
    }
    if (strip.current) {
      if (!wref.current) wref.current = strip.current.scrollWidth / 3
      strip.current.style.transform = `translate3d(${(-(d.y * 0.7) % (wref.current || 1)).toFixed(1)}px,0,0)`
    }
  })

  const tapeText = DATA.skills.map((k) => k).join('  ✦  ') + '  ✦  '
  return (
    <section id="skills" className="scene" style={{ height: '280vh' }}>
      <div className="pin"><div className="inner">
        <div className="skills-head">
          <div ref={lab}><Label n="04">Toolkit</Label></div>
          <h2 className="h2" ref={title}>EVERYTHING<br /><em>IN ORBIT.</em></h2>
        </div>
        <div className="tape" ref={tape}>
          <div className="tape-strip" ref={strip}>
            <span>{tapeText}</span><span>{tapeText}</span><span>{tapeText}</span>
          </div>
        </div>
      </div></div>
      {back && createPortal(
        <div className="orbit orbit-back" ref={bl}>
          {DATA.skills.map((k, i) => (<div className="chip chip-b" key={k} ref={(el) => { backs.current[i] = el }}>{k}</div>))}
        </div>, back)}
      {front && createPortal(
        <div className="orbit orbit-front" ref={fl}>
          {DATA.skills.map((k, i) => (<div className="chip chip-f" key={k} ref={(el) => { fronts.current[i] = el }}>{k}</div>))}
        </div>, front)}
    </section>
  )
}
