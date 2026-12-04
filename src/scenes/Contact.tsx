import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { DATA } from '../data'
import { useLayers, useScene, useTick, clamp, easeOutCubic, CONTACT, director } from '../engine/hooks'
import { Label } from '../components/Chrome'

export default function Contact() {
  const { back } = useLayers()
  const wrap = useRef<HTMLDivElement>(null)
  const giant = useRef<HTMLDivElement>(null)
  const mail = useRef<HTMLAnchorElement>(null)
  const links = useRef<HTMLDivElement>(null)
  const foot = useRef<HTMLDivElement>(null)
  const lab = useRef<HTMLDivElement>(null)
  const [user, dom] = DATA.email.split('@')

  useTick((d) => {
    const v = d.view
    const on = v.active === CONTACT
    const t = on ? v.t : 0
    if (wrap.current) {
      if (t < 0.002) wrap.current.style.display = 'none'
      else {
        const skew = 0.2 * d.vh
        const e = -skew + (d.vw + 2 * skew) * t
        wrap.current.style.display = 'block'
        wrap.current.style.clipPath = t >= 0.998 ? 'none' : `polygon(0 0, ${(e + skew).toFixed(1)}px 0, ${(e - skew).toFixed(1)}px 100%, 0 100%)`
      }
    }
    const c = easeOutCubic(clamp((t - 0.35) / 0.65))
    if (giant.current) { giant.current.style.opacity = c.toFixed(3); giant.current.style.transform = `translate3d(0,${((1 - c) * 9).toFixed(2)}vh,0)` }
    const set = (el: HTMLElement | null, delay: number, dy: number) => {
      if (!el) return
      const k = easeOutCubic(clamp((t - 0.55 - delay) / 0.45))
      el.style.opacity = k.toFixed(3)
      el.style.transform = `translate3d(0,${((1 - k) * dy).toFixed(1)}px,0)`
      el.style.visibility = k < 0.005 ? 'hidden' : 'visible'
    }
    set(lab.current, 0, 20); set(mail.current, 0.05, 50); set(links.current, 0.1, 50); set(foot.current, 0.15, 20)
  })
  useScene('contact', () => {})

  return (
    <section id="contact" className="scene" style={{ height: '240vh' }}>
      <div className="pin"><div className="inner">
        <div className="c-lab" ref={lab}><Label n="06">Contact</Label></div>
        <a className="c-mail" ref={mail} href={'mailto:' + DATA.email} data-cursor="Write">
          <span className="ul"><span>{user}</span></span>
          <span className="ul dom"><span>@{dom}</span></span>
        </a>
        <div className="c-links" ref={links}>
          <a href={DATA.github} target="_blank" rel="noreferrer" data-cursor="Open"><span>GitHub</span><i>↗</i></a>
          <a href={DATA.linkedin} target="_blank" rel="noreferrer" data-cursor="Open"><span>LinkedIn</span><i>↗</i></a>
          <a href={DATA.resume} download data-cursor="PDF"><span>Résumé</span><i>↗</i></a>
        </div>
        <div className="c-foot mono" ref={foot}>
          <span>© {new Date().getFullYear()} {DATA.full}</span>
          <a href="#hero" onClick={(e) => { e.preventDefault(); director.toTop() }} data-cursor="Top">Back to top ↑</a>
        </div>
      </div></div>
      {back && createPortal(
        <div className="contact-back" ref={wrap} style={{ display: 'none' }}>
          <div className="contact-giant" ref={giant}><span>LET'S</span><span>TALK</span></div>
        </div>, back)}
    </section>
  )
}
