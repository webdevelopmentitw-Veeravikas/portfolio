import { useEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'

/** Glass card that 3D-tilts toward the cursor (±14°) with a moving radial glare. */
export default function TiltCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null)
  const glare = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = root.current!
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' })
    gsap.set(el, { transformPerspective: 900 })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
      ry((x - 0.5) * 28); rx(-(y - 0.5) * 28)
      if (glare.current) glare.current.style.background = `radial-gradient(260px circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.85), rgba(255,255,255,0) 60%)`
    }
    const leave = () => { rx(0); ry(0); if (glare.current) glare.current.style.background = 'none' }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [])
  return (
    <div ref={root} className={'tilt ' + className}>
      <div className="tilt-glare" ref={glare} />
      {children}
    </div>
  )
}
