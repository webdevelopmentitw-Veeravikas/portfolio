import { useEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { director, SCENES, CONTACT } from '../engine/director'
import { frames } from '../engine/frames'
import { DATA } from '../data'

/* ——— Roll button with magnetic motion ——— */
export function Btn({ children, variant = 'red', href, onClick, cursor = 'Go', download }: {
  children: string; variant?: 'red' | 'line'; href?: string; onClick?: () => void; cursor?: string; download?: boolean
}) {
  const ref = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (window.matchMedia('(pointer: coarse)').matches) return
    const qx = gsap.quickTo(el, 'x', { duration: 1, ease: 'elastic.out(1,0.4)' })
    const qy = gsap.quickTo(el, 'y', { duration: 1, ease: 'elastic.out(1,0.4)' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      qx((e.clientX - (r.left + r.width / 2)) * 0.35); qy((e.clientY - (r.top + r.height / 2)) * 0.35)
    }
    const leave = () => { qx(0); qy(0) }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [])
  return (
    <a ref={ref} className={'btn btn-' + variant} href={href ?? '#'} data-cursor={cursor}
      {...(download ? { download: '' } : {})}
      onClick={(e) => { if (onClick) { e.preventDefault(); onClick() } }}>
      <span className="btn-fill" />
      <span className="btn-roll"><span>{children}</span><span>{children}</span></span>
    </a>
  )
}

/* ——— Preloader ——— */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null)
  const num = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const bot = useRef<HTMLDivElement>(null)
  const l1 = useRef<HTMLDivElement>(null)
  const l2 = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let target = 0, v = 0, finished = false
    frames.onProgress = (f) => { target = f }
    const tick = () => {
      v = Math.min(100, v + Math.max(0.25, (target * 100 - v) * 0.08))
      if (v > target * 100) v = target * 100
      if (num.current) num.current.textContent = String(Math.round(v)).padStart(3, '0')
      if (!finished && v >= 99.6 && frames.ready) {
        finished = true
        gsap.ticker.remove(tick)
        if (num.current) num.current.textContent = '100'
        const tl = gsap.timeline()
        tl.to([l1.current, l2.current, num.current], { yPercent: -140, opacity: 0, duration: 0.7, ease: 'power3.in', stagger: 0.05 })
          .to(top.current, { yPercent: -100, duration: 1.2, ease: 'expo.inOut' }, '>-0.1')
          .to(bot.current, { yPercent: 100, duration: 1.2, ease: 'expo.inOut' }, '<')
          .add(() => { window.dispatchEvent(new Event('intro')) }, '>-0.7')
          .add(() => { director.start(); if (root.current) root.current.style.display = 'none' }, '>-0.2')
      }
    }
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick) }
  }, [])
  return (
    <div className="pre" ref={root}>
      <div className="pre-half pre-top" ref={top} />
      <div className="pre-half pre-bot" ref={bot} />
      <div className="pre-center">
        <div className="mono pre-l" ref={l1}>{DATA.full} — Portfolio</div>
        <div className="pre-num" ref={num}>000</div>
        <div className="mono pre-l" ref={l2}>Loading frames</div>
      </div>
    </div>
  )
}

/* ——— HUD ——— */
export function HUD() {
  const root = useRef<HTMLDivElement>(null)
  const pills = useRef<(HTMLAnchorElement | null)[]>([])
  const pct = useRef<HTMLSpanElement>(null)
  const rail = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let lastA = -1, lastW = false
    return director.subscribe((d) => {
      const a = d.view.active
      const white = a === CONTACT && d.view.t > 0.6
      if (a !== lastA) { pills.current.forEach((p, i) => p?.classList.toggle('on', i === a)); lastA = a }
      if (white !== lastW) { root.current?.classList.toggle('white', white); lastW = white }
      if (pct.current) pct.current.textContent = String(Math.round(d.progress * 100)).padStart(2, '0') + '%'
      if (rail.current) rail.current.style.transform = `scaleY(${d.progress.toFixed(4)})`
    })
  }, [])
  return (
    <div className="hud" ref={root}>
      <div className="hud-logo" data-cursor="Top" onClick={() => director.toTop()}>{DATA.first}<sup>®</sup></div>
      <nav className="hud-nav">
        {SCENES.map((s, i) => (
          <a key={s.id} href={'#' + s.id} ref={(el) => { pills.current[i] = el }} className={i === 0 ? 'on' : ''}
            onClick={(e) => { e.preventDefault(); director.scrollTo(i) }}>{s.label}</a>
        ))}
      </nav>
      <div className="hud-prog">
        <span className="mono" ref={pct}>00%</span>
        <span className="hud-rail"><span ref={rail} /></span>
      </div>
    </div>
  )
}

/* ——— Cursor (desktop only) ——— */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    document.documentElement.classList.add('has-cursor')
    let x = -100, y = -100, rx = -100, ry = -100
    const mv = (e: PointerEvent) => { x = e.clientX; y = e.clientY }
    const over = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest?.('[data-cursor]') as HTMLElement | null
      ring.current?.classList.toggle('big', !!t)
      if (t && label.current) label.current.textContent = t.dataset.cursor || ''
    }
    const tick = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`
    }
    window.addEventListener('pointermove', mv); window.addEventListener('mouseover', over)
    gsap.ticker.add(tick)
    return () => { window.removeEventListener('pointermove', mv); window.removeEventListener('mouseover', over); gsap.ticker.remove(tick) }
  }, [])
  return (
    <>
      <div className="cur-ring" ref={ring}><span ref={label} className="mono" /></div>
      <div className="cur-dot" ref={dot} />
    </>
  )
}

export function Label({ n, children }: { n: string; children: ReactNode }) {
  return <div className="label mono"><b>({n})</b> — {children}</div>
}
