import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { DATA } from '../data'
import { useIntro, useLayers, useScene, fx, marks, clamp, director } from '../engine/hooks'
import { Btn } from '../components/Chrome'

export default function Hero() {
  const { back } = useLayers()
  const name = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null)
  const hi = useRef<HTMLDivElement>(null)
  const btns = useRef<HTMLDivElement>(null)
  const desc = useRef<HTMLParagraphElement>(null)
  const words = useRef<(HTMLSpanElement | null)[]>([])
  const intro = useRef({ done: false })
  const letters = DATA.word.split('')
  const mk = marks(DATA.tagline)
  const hlIdx = mk.map((m, i) => (m.k ? i : -1)).filter((i) => i >= 0)

  useLayoutEffect(() => {
    gsap.set(front.current!.querySelectorAll('.mask > span'), { yPercent: 110 })
  }, [])

  useIntro(() => {
    const L = name.current?.querySelectorAll('.ch-in')
    gsap.timeline()
      .fromTo(L!, { yPercent: 115, rotateX: -80, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, stagger: 0.07, duration: 1.6, ease: 'expo.out' })
      .fromTo(front.current!.querySelectorAll('.mask > span'), { yPercent: 110 }, { yPercent: 0, stagger: 0.12, duration: 1.3, ease: 'expo.out' }, 0.25)
      .fromTo([hi.current, desc.current, btns.current], { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out' }, 0.5)
      .add(() => { intro.current.done = true })
  })

  useScene('hero', (s) => {
    const o = Math.max(0, 1 - s.exit * 2.4)
    if (name.current) {
      name.current.style.opacity = String(o * clamp(s.vis * 4))
      name.current.querySelectorAll<HTMLElement>('.ch').forEach((c, i) => {
        c.style.transform = `translate3d(0,${((i % 2 ? 1 : -1) * s.p * 26).toFixed(1)}px,0)`
      })
    }
    if (front.current) {
      front.current.style.opacity = o.toFixed(3)
      front.current.style.visibility = o < 0.005 ? 'hidden' : 'visible'
      front.current.style.transform = `translate3d(0,${(-s.exit * 40).toFixed(1)}px,0)`
    }
    // highlighter "reads" the description as you scroll
    const pr = clamp(s.p * 1.7)
    const n = mk.length
    hlIdx.forEach((wi, j) => {
      const el = words.current[wi]
      if (!el) return
      const seg = (j + 1) / hlIdx.length
      const w = clamp((pr * 1.15 - (seg - 1 / hlIdx.length)) * hlIdx.length)
      el.style.setProperty('--hl', w.toFixed(3))
    })
    void n
  })

  return (
    <section id="hero" className="scene" style={{ height: '230vh' }}>
      <div className="pin"><div className="inner">
        <div className="hero-copy" ref={front}>
          <div className="hero-hi" ref={hi}>{DATA.greeting} <b>{DATA.full}</b> —</div>
          <h1 className="hero-title">
            <span className="mask"><span>{DATA.role[0]}</span></span>
            <span className="mask red"><span>{DATA.role[1]}</span></span>
          </h1>
          <p className="hero-desc" ref={desc}>
            {mk.map((m, i) => (
              <span key={i} className={m.k ? 'hlw' : ''} ref={(el) => { words.current[i] = el }}>{m.w}{' '}</span>
            ))}
          </p>
          <div className="hero-btns" ref={btns}>
            <Btn variant="red" onClick={() => director.scrollTo(2)} cursor="Go">See my work ↘</Btn>
            <Btn variant="line" href={DATA.resume} download cursor="PDF">Download résumé</Btn>
          </div>
        </div>
      </div></div>
      {back && createPortal(
        <div className="hero-name" ref={name}>
          {letters.map((c, i) => (<span className="ch" key={i}><span className="ch-in">{c}</span></span>))}
        </div>, back)}
    </section>
  )
}
