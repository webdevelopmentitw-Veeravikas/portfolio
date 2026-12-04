import { useRef } from 'react'
import { DATA } from '../data'
import { useScene, clamp, easeOutCubic, smoothstep } from '../engine/hooks'
import { Label } from '../components/Chrome'

const N = DATA.credentials.length

export default function Awards() {
  const lab = useRef<HTMLDivElement>(null)
  const cnt = useRef<(HTMLDivElement | null)[]>([])
  const nums = useRef<(HTMLSpanElement | null)[]>([])
  const cyl = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useScene('awards', (s) => {
    const o = Math.max(0, 1 - s.exit * 2.4)
    if (lab.current) { const e = easeOutCubic(clamp(s.enter * 1.6)); lab.current.style.opacity = (e * o).toFixed(3); lab.current.style.transform = `translate3d(0,${(1 - e) * 24}px,0)` }
    cnt.current.forEach((c, i) => {
      if (!c) return
      const f = easeOutCubic(clamp(s.enter * 1.7 - 0.1 - i * 0.14))
      c.style.opacity = (f * o).toFixed(3)
      c.style.visibility = f * o < 0.005 ? 'hidden' : 'visible'
      c.style.transform = `perspective(900px) rotateX(${(-100 * (1 - f)).toFixed(2)}deg)`
      const v = DATA.counters[i].n * smoothstep(0.02, 0.3 + i * 0.03, s.p + (s.enter < 1 ? 0 : 0))
      const el = nums.current[i]
      if (el) el.textContent = Math.round(v).toLocaleString('en-US')
    })
    if (cyl.current) {
      const e = easeOutCubic(clamp(s.enter * 1.5 - 0.2))
      cyl.current.style.opacity = (e * o).toFixed(3)
      cyl.current.style.visibility = e * o < 0.005 ? 'hidden' : 'visible'
      cyl.current.style.transform = `translate3d(0,${(1 - e) * 60}px,0)`
    }
    if (ring.current) ring.current.style.transform = `translateZ(-360px) rotateX(-14deg) rotateY(${(-s.p * (360 - 360 / N)).toFixed(2)}deg)`
  })

  return (
    <section id="awards" className="scene" style={{ height: '320vh' }}>
      <div className="pin"><div className="inner">
        <div className="awards-col">
          <div ref={lab}><Label n="05">Awards</Label></div>
          <div className="counters">
            {DATA.counters.map((c, i) => (
              <div className={'counter ' + (i % 2 ? 'blk' : 'red')} key={c.label} ref={(el) => { cnt.current[i] = el }}>
                <div className="counter-n"><span ref={(el) => { nums.current[i] = el }}>0</span><i>{c.suffix}</i></div>
                <div className="mono counter-l">{c.label}</div>
              </div>
            ))}
          </div>
          <div className="cyl" ref={cyl}>
            <div className="cyl-ring" ref={ring}>
              {DATA.credentials.map((c, i) => (
                <div className="ccard" key={c.t} style={{ transform: `rotateY(${(360 / N) * i}deg) translateZ(360px)` }}>
                  <div className={'cf front' + (i % 3 === 2 ? ' red' : '')}>
                    <div className="cf-t">{c.t}</div>
                    <div className="mono cf-s">{c.s}</div>
                    <span className="seal">✓</span>
                  </div>
                  <div className="cf back" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div></div>
    </section>
  )
}
