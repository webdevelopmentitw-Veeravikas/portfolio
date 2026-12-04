import { useEffect, useRef } from 'react'
import { director, mouse, CONTACT } from '../engine/director'
import { frames } from '../engine/frames'

export default function Stage() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    let vw = window.innerWidth, vh = window.innerHeight, dpr = 1, last = ''
    const resize = () => {
      vw = window.innerWidth; vh = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr)
      cv.style.width = vw + 'px'; cv.style.height = vh + 'px'
      last = ''
    }
    resize()
    window.addEventListener('resize', resize)

    const paint = (f: number, x: number, k: number, alpha: number, dx: number) => {
      const man = frames.man
      const si = frames.shotIndex(f)
      const S = man.shots[si]
      const [bx, by, bw, bh] = S.box
      const mobile = vw < 820
      let scale = (vh * k) / 900
      if (mobile) scale = Math.min((vh * 0.74) / 900, (vw * 1.05) / (si === 1 ? bw * 0.55 : bw))
      const px = mouse.sx * 14, py = (mouse.sy + 1) * 7
      const offY = vh - 900 * scale + py
      const offX = (mobile ? 0.5 : x) * vw - S.cx * 1600 * scale + px + dx
      const fl = Math.floor(f), fr = f - fl
      const draw = (n: number, a: number) => {
        const img = frames.get(n)
        if (!img) return
        ctx.globalAlpha = a
        ctx.drawImage(img, offX + bx * scale, offY + by * scale, bw * scale, bh * scale)
      }
      draw(fl, alpha)
      if (fr > 0.004 && fl + 1 <= S.to) draw(fl + 1, alpha * fr)
      ctx.globalAlpha = 1
    }

    const off = director.subscribe((d) => {
      if (!frames.man) return
      const v = d.view
      vw = d.vw || vw
      const q = (n: number) => Math.round(n * 32)
      const t = v.t
      const key = [vw, vh, frames.loaded, q(v.inF), v.inX, v.inK, t > 0.002 && t < 0.998 ? [q(v.outF), q(t * 4)] : 'n',
        v.active === CONTACT, Math.round(mouse.sx * 14 * 4), Math.round(mouse.sy * 14 * 4)].join('|')
      if (key === last) return
      last = key
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, vw, vh)
      if (t <= 0.002 || v.prev < 0) { paint(v.inF, v.inX, v.inK, 1, 0); return }
      if (t >= 0.998) { paint(v.inF, v.inX, v.inK, 1, 0); return }
      // —— blade transition ——
      const skew = 0.2 * vh
      const e = -skew + (vw + 2 * skew) * t
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(e + skew, 0); ctx.lineTo(vw + 300, 0); ctx.lineTo(vw + 300, vh); ctx.lineTo(e - skew, vh); ctx.closePath()
      ctx.clip()
      paint(v.outF, v.outX, v.outK, 1 - 0.35 * t, 60 * t)
      ctx.restore()
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(-300, 0); ctx.lineTo(e + skew, 0); ctx.lineTo(e - skew, vh); ctx.lineTo(-300, vh); ctx.closePath()
      ctx.clip()
      paint(v.inF, v.inX, v.inK, 1, -60 * (1 - t))
      ctx.restore()
      // blade
      const col = v.active === CONTACT ? '255,255,255' : '255,31,31'
      const g = ctx.createLinearGradient(e, 0, e - 90, 0)
      g.addColorStop(0, `rgba(${col},0.34)`); g.addColorStop(1, `rgba(${col},0)`)
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(e + skew, 0); ctx.lineTo(e + skew - 90, 0); ctx.lineTo(e - skew - 90, vh); ctx.lineTo(e - skew, vh); ctx.closePath()
      ctx.fill()
      ctx.save()
      ctx.shadowColor = `rgb(${col})`; ctx.shadowBlur = 24
      ctx.strokeStyle = `rgb(${col})`; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(e + skew, 0); ctx.lineTo(e - skew, vh); ctx.stroke()
      ctx.restore()
    })
    return () => { off(); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={ref} className="stage" />
}
