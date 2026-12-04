import { createContext, useContext, useEffect, useRef } from 'react'
import { director, SCENES, clamp, easeOutCubic, type SceneState, type Tick } from './director'

export * from './director'

export const LayerCtx = createContext<{ back: HTMLElement | null; front: HTMLElement | null }>({ back: null, front: null })
export const useLayers = () => useContext(LayerCtx)

/** Subscribe to the director; fn mutates DOM through refs only (no React state). */
export function useTick(fn: (d: Tick) => void) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => director.subscribe((d) => ref.current(d)), [])
}

/** Subscribe to one scene's state. */
export function useScene(id: string, fn: (s: SceneState, d: Tick) => void) {
  const idx = SCENES.findIndex((s) => s.id === id)
  useTick((d) => fn(d.scenes[idx], d))
}

/** Standard reveal: fade + translate in on enter, fade out fast on exit. */
export function fx(el: HTMLElement | null, enter: number, exit: number, dy = 40, delay = 0, k = 1.6) {
  if (!el) return
  const e = easeOutCubic(clamp(enter * k - delay))
  const o = e * Math.max(0, 1 - exit * 2.4)
  el.style.opacity = o.toFixed(3)
  el.style.transform = `translate3d(0,${((1 - e) * dy).toFixed(1)}px,0)`
  el.style.visibility = o < 0.005 ? 'hidden' : 'visible'
}

export const useIntro = (fn: () => void) => {
  useEffect(() => {
    window.addEventListener('intro', fn)
    return () => window.removeEventListener('intro', fn)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/** Split a string with {{keyword}} markers into words carrying a keyword flag. */
export function marks(s: string): { w: string; k: boolean }[] {
  const out: { w: string; k: boolean }[] = []
  s.split(/(\{\{.*?\}\})/).forEach((part) => {
    const k = part.startsWith('{{')
    const txt = k ? part.slice(2, -2) : part
    txt.split(/\s+/).filter(Boolean).forEach((w) => out.push({ w, k }))
  })
  return out
}
