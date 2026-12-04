import Lenis from 'lenis'
import gsap from 'gsap'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
export const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4)
export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export interface SceneDef { id: string; from: number; to: number; x: number; k: number; label: string }

// from/to are video frames; to < from plays in reverse.
// The clip has two real shots: S1 (0–60, standing) and S2 (73–239, seated → standing).
export const SCENES: SceneDef[] = [
  { id: 'hero', from: 0, to: 60, x: 0.7, k: 1.0, label: 'Hello' },
  { id: 'about', from: 73, to: 120, x: 0.27, k: 1.0, label: 'About' },
  { id: 'work', from: 120, to: 178, x: 0.77, k: 0.86, label: 'Work' },
  { id: 'journey', from: 180, to: 205, x: 0.26, k: 0.9, label: 'Journey' },
  { id: 'skills', from: 205, to: 222, x: 0.5, k: 0.9, label: 'Toolkit' },
  { id: 'awards', from: 222, to: 239, x: 0.75, k: 0.92, label: 'Awards' },
  { id: 'contact', from: 60, to: 0, x: 0.5, k: 0.8, label: 'Contact' },
]
export const HEIGHTS = [230, 280, 460, 240, 280, 320, 240]
export const CONTACT = SCENES.length - 1

export interface SceneState { top: number; h: number; enter: number; p: number; exit: number; vis: number }
export interface View {
  active: number; prev: number; t: number
  inF: number; inX: number; inK: number
  outF: number; outX: number; outK: number
}
export interface Tick { y: number; vw: number; vh: number; time: number; scenes: SceneState[]; view: View; progress: number }

export const mouse = { x: 0, y: 0, sx: 0, sy: 0, px: 0, py: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', (e) => {
    mouse.px = e.clientX; mouse.py = e.clientY
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1
  })
}

type Sub = (d: Tick) => void

class Director {
  lenis!: Lenis
  subs = new Set<Sub>()
  els: HTMLElement[] = []
  tops: number[] = []
  hs: number[] = []
  vw = 1
  vh = 1
  docH = 1
  started = false
  last!: Tick

  init() {
    if (this.started) return
    this.started = true
    ;(window as unknown as { __director: Director }).__director = this
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    this.lenis = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
    this.lenis.stop()
    gsap.ticker.add((time) => {
      this.lenis.raf(time * 1000)
      this.tick(time)
    })
    gsap.ticker.lagSmoothing(0)
    this.els = SCENES.map((s) => document.getElementById(s.id) as HTMLElement)
    const measure = () => {
      this.vw = window.innerWidth
      this.vh = window.innerHeight
      const sy = window.scrollY
      this.tops = this.els.map((e) => e.getBoundingClientRect().top + sy)
      this.hs = this.els.map((e) => e.offsetHeight)
      this.docH = document.documentElement.scrollHeight
    }
    measure()
    const ro = new ResizeObserver(measure)
    this.els.forEach((e) => ro.observe(e))
    ro.observe(document.body)
    window.addEventListener('resize', measure)
  }

  start() { this.lenis.start() }
  stop() { this.lenis.stop() }

  subscribe(fn: Sub) {
    this.subs.add(fn)
    if (this.last) fn(this.last)
    return () => { this.subs.delete(fn) }
  }

  scrollTo(i: number) {
    this.lenis.scrollTo(i === 0 ? 0 : this.tops[i], { duration: 2.2, easing: easeOutQuart })
  }
  toTop() { this.lenis.scrollTo(0, { duration: 2.4, easing: easeOutQuart }) }

  tick(time: number) {
    const { vw, vh } = this
    const y = this.lenis.scroll
    // mouse smoothing lives here so every consumer sees the same value
    mouse.sx += (mouse.x - mouse.sx) * 0.06
    mouse.sy += (mouse.y - mouse.sy) * 0.06

    const scenes: SceneState[] = SCENES.map((_, i) => {
      const top = this.tops[i], h = this.hs[i]
      const enter = clamp((y - (top - vh)) / vh)
      const p = clamp((y - top) / Math.max(1, h - vh))
      const exit = clamp((y - (top + h - vh)) / vh)
      const vis = clamp(Math.min(enter * 1.6, 1 - exit * 2.2))
      return { top, h, enter, p, exit, vis }
    })

    const lead = 0.78 * vh, span = 0.62 * vh
    let a = 0
    for (let i = 0; i < SCENES.length; i++) if (y >= this.tops[i] - lead) a = i
    const frameOf = (i: number) => SCENES[i].from + (SCENES[i].to - SCENES[i].from) * scenes[i].p
    let t = 0
    let prev = -1
    if (a > 0) {
      prev = a - 1
      t = easeInOutSine(clamp((y - (this.tops[a] - lead)) / span))
    }
    const view: View = {
      active: a, prev, t,
      inF: frameOf(a), inX: SCENES[a].x, inK: SCENES[a].k,
      outF: prev >= 0 ? SCENES[prev].to : 0,
      outX: prev >= 0 ? SCENES[prev].x : 0,
      outK: prev >= 0 ? SCENES[prev].k : 1,
    }
    const progress = clamp(y / Math.max(1, this.docH - vh))
    const d: Tick = { y, vw, vh, time, scenes, view, progress }
    this.last = d
    this.subs.forEach((fn) => fn(d))
  }
}

export const director = new Director()
