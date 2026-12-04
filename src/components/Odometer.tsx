import { forwardRef, useImperativeHandle, useRef } from 'react'
import { smoothstep, clamp } from '../engine/director'

export interface OdometerHandle { set: (v: number) => void }

/** Mechanical odometer: digit columns 0–9,0 that roll; the lowest digit snaps with smoothstep .55–1. */
const Odometer = forwardRef<OdometerHandle, { digits: number; className?: string; pad?: boolean }>(
  ({ digits, className = '', pad = true }, ref) => {
    const cols = useRef<(HTMLSpanElement | null)[]>([])
    useImperativeHandle(ref, () => ({
      set(v: number) {
        v = Math.max(0, v)
        for (let k = 0; k < digits; k++) {
          const place = digits - 1 - k // column index k from the left → power place
          const pow = Math.pow(10, place)
          let pos: number
          if (place === 0) pos = (Math.floor(v) % 10) + smoothstep(0.55, 1, v - Math.floor(v))
          else {
            const rem = v % pow
            pos = (Math.floor(v / pow) % 10) + smoothstep(0.55, 1, clamp(rem - (pow - 1)))
          }
          const el = cols.current[k]
          if (el) el.style.transform = `translate3d(0,${(-pos * (100 / 11)).toFixed(3)}%,0)`
          const wrap = el?.parentElement
          if (wrap && !pad) wrap.style.display = v < pow && place > 0 ? 'none' : ''
        }
      },
    }))
    return (
      <span className={'odo ' + className} aria-hidden>
        {Array.from({ length: digits }, (_, k) => (
          <span className="odo-col" key={k}>
            <span className="odo-strip" ref={(el) => { cols.current[k] = el }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, i) => (<span key={i}>{n}</span>))}
            </span>
          </span>
        ))}
      </span>
    )
  },
)
export default Odometer
