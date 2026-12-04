export interface Shot { from: number; to: number; box: [number, number, number, number]; cx: number }
export interface Manifest { w: number; h: number; count: number; shots: Shot[] }

export class Frames {
  man!: Manifest
  imgs: (HTMLImageElement | null)[] = []
  loaded = 0
  total = 0
  dir = 'lg'
  onProgress: (frac: number) => void = () => {}
  onLoad: () => void = () => {}
  ready = false

  async init() {
    const res = await fetch('./frames/manifest.json')
    this.man = await res.json()
    this.imgs = new Array(this.man.count).fill(null)
    this.dir = window.innerWidth < 820 ? 'sm' : 'lg'
    this.total = this.man.shots.reduce((n, s) => n + (s.to - s.from + 1), 0)
  }

  shotIndex(f: number) {
    const fl = Math.round(f)
    const s = this.man.shots
    for (let i = 0; i < s.length; i++) if (fl >= s[i].from && fl <= s[i].to) return i
    // nearest shot
    let best = 0, bd = 1e9
    s.forEach((sh, i) => { const d = Math.min(Math.abs(fl - sh.from), Math.abs(fl - sh.to)); if (d < bd) { bd = d; best = i } })
    return best
  }

  private order() {
    const seen = new Set<number>()
    const out: number[] = []
    const push = (f: number) => { if (!seen.has(f)) { seen.add(f); out.push(f) } }
    this.man.shots.forEach((s) => { push(s.from); push(s.to) })
    for (const stride of [8, 4, 2, 1])
      this.man.shots.forEach((s) => { for (let f = s.from; f <= s.to; f++) if ((f - s.from) % stride === 0) push(f) })
    return out
  }

  // Resolves when the first quarter has loaded; the rest streams in.
  load(): Promise<void> {
    const queue = this.order()
    const need = Math.ceil(this.total / 4)
    let qi = 0, done = 0
    return new Promise((resolve) => {
      const finish = () => { done++; this.onProgress(Math.min(1, done / need)); if (done === need) { this.ready = true; resolve() } }
      const worker = async () => {
        while (qi < queue.length) {
          const f = queue[qi++]
          const img = new Image()
          img.src = `./frames/${this.dir}/f${String(f).padStart(3, '0')}.webp`
          try { await img.decode(); this.imgs[f] = img; this.loaded++; this.onLoad() } catch { /* leave null → falls back */ }
          finish()
        }
      }
      for (let i = 0; i < 6; i++) worker()
    })
  }

  get(f: number): HTMLImageElement | null {
    const fl = Math.round(f)
    const s = this.man.shots[this.shotIndex(fl)]
    if (this.imgs[fl]) return this.imgs[fl]
    for (let d = 1; d <= s.to - s.from; d++) {
      const a = fl - d, b = fl + d
      if (a >= s.from && this.imgs[a]) return this.imgs[a]
      if (b <= s.to && this.imgs[b]) return this.imgs[b]
    }
    return null
  }
}

export const frames = new Frames()
