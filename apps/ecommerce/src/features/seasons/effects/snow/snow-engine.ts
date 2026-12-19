interface Edge {
  left: number
  right: number
  top: number
}

/** The flake crossed the element's top edge this frame, coming from above, inside its span. */
export function landsOnTop(x: number, prevY: number, y: number, r: number, el: Edge) {
  return x >= el.left && x <= el.right && prevY + r <= el.top && y + r >= el.top
}

/** 1 during `hold`, then linear to 0 over `fade` (all in ms). */
export function fadeAlpha(age: number, hold: number, fade: number) {
  return Math.min(1, Math.max(0, 1 - (age - hold) / fade))
}

/** Removes the oldest entries (smallest `born`) until at most `cap` remain. */
export function evictOldest(list: { born: number }[], cap: number) {
  while (list.length > cap) {
    let oldest = 0
    for (let i = 1; i < list.length; i++) if (list[i].born < list[oldest].born) oldest = i
    list.splice(oldest, 1)
  }
}

/** Crystal sprite diameters (CSS px). Quantised on purpose: one cached bitmap per bucket, never per flake. */
export const CRYSTAL_SIZES = [6, 8, 11] as const

/** Sprite for a flake radius: -1 = soft dot (far, small flakes), else the crystal bucket index. */
export function spriteFor(r: number): number {
  if (r < 1.8) return -1
  const d = r * 2 * 2.2 // crystals read larger than the dot they replace
  let best = 0
  for (let i = 1; i < CRYSTAL_SIZES.length; i++)
    if (Math.abs(CRYSTAL_SIZES[i] - d) < Math.abs(CRYSTAL_SIZES[best] - d)) best = i
  return best
}

interface Flake {
  x: number
  y: number
  r: number
  speed: number
  phase: number
  sway: number
  angle: number
  spin: number
}
interface Settled {
  x: number
  /** Viewport y for the bottom pile, document y for flakes resting on an element. */
  y: number
  r: number
  born: number
  hold: number
  fade: number
  onDoc: boolean
  angle: number
}

/**
 * Six-armed crystal (or a soft dot) pre-rendered once in device pixels, halo baked in: the frame
 * loop only stamps bitmaps with drawImage (no paths, no per-frame shadowBlur).
 */
function makeSprite(cssSize: number, dpr: number, light: boolean, crystal: boolean) {
  const pad = 4
  const side = Math.ceil((cssSize + pad * 2) * dpr)
  const c = document.createElement('canvas')
  c.width = c.height = side
  const g = c.getContext('2d')!
  g.translate(side / 2, side / 2)
  g.shadowColor = light ? 'rgba(110, 82, 36, 0.75)' : 'rgba(120, 90, 40, 0.45)'
  g.shadowBlur = (light ? 4 : 3) * dpr
  g.fillStyle = g.strokeStyle = '#fff'
  const R = (cssSize / 2) * dpr
  if (!crystal) {
    g.beginPath()
    g.arc(0, 0, R, 0, Math.PI * 2)
    g.fill()
    return c
  }
  const arm = new Path2D()
  arm.moveTo(0, 0)
  arm.lineTo(R, 0)
  for (const [at, len] of [
    [0.45, 0.28],
    [0.7, 0.2],
  ]) {
    arm.moveTo(R * at, 0)
    arm.lineTo(R * (at + len * 0.6), -R * len)
    arm.moveTo(R * at, 0)
    arm.lineTo(R * (at + len * 0.6), R * len)
  }
  g.lineCap = 'round'
  g.lineWidth = Math.max(1, R / 6)
  for (let i = 0; i < 6; i++) {
    g.stroke(arm)
    g.rotate(Math.PI / 3)
  }
  return c
}

const MAX_SETTLED = 120
const rand = (a: number, b: number) => a + Math.random() * (b - a)

export function createSnow(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const visible = new Set<HTMLElement>()
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const el = e.target as HTMLElement
      if (e.isIntersecting) visible.add(el)
      else visible.delete(el)
    }
  })
  let w = 0
  let h = 0
  let flakes: Flake[] = []
  const settled: Settled[] = []
  let raf = 0
  let last = 0
  let scanTimer = 0
  let resizeRaf = 0

  const spawn = (top = false): Flake => ({
    x: rand(0, w),
    y: top ? rand(-20, -4) : rand(0, h),
    r: rand(1, 3.2),
    speed: rand(25, 55),
    phase: rand(0, Math.PI * 2),
    sway: rand(8, 22),
    angle: rand(0, Math.PI * 2),
    spin: rand(-0.6, 0.6),
  })
  let spriteTheme: boolean | null = null
  let dotSprite: HTMLCanvasElement
  let crystals: HTMLCanvasElement[] = []
  const ensureSprites = () => {
    const light = !document.documentElement.classList.contains('dark')
    if (light === spriteTheme) return
    spriteTheme = light
    dotSprite = makeSprite(4, dpr, light, false)
    crystals = CRYSTAL_SIZES.map((size) => makeSprite(size, dpr, light, true))
  }
  const resize = () => {
    const nw = window.innerWidth
    const nh = window.innerHeight
    // Mobile URL bar: small height-only changes must not clear the canvas on every scroll.
    if (nw === w && Math.abs(nh - h) < 120 && canvas.width) return
    w = nw
    h = nh
    canvas.width = w * dpr
    canvas.height = h * dpr
    const count = w < 768 ? 18 : 35
    flakes = Array.from({ length: count }, (_, i) => flakes[i] ?? spawn())
    for (const s of settled) if (!s.onDoc) s.y = Math.min(s.y, h - s.r)
  }
  const onResize = () => {
    cancelAnimationFrame(resizeRaf)
    resizeRaf = requestAnimationFrame(resize)
  }
  const scan = () =>
    document.querySelectorAll<HTMLElement>('[data-snow-surface]').forEach((el) => io.observe(el))

  const settle = (f: Flake, x: number, y: number, onDoc: boolean, now: number) => {
    const { r, angle } = f
    settled.push({
      x,
      y,
      r,
      born: now,
      hold: rand(3000, 6000),
      fade: rand(6000, 10000),
      onDoc,
      angle,
    })
    evictOldest(settled, MAX_SETTLED)
  }

  /** Stamps the flake's sprite; device-pixel transform so the bitmap is drawn 1:1 (no blur). */
  const draw = (x: number, y: number, r: number, angle: number, alpha: number) => {
    const kind = spriteFor(r)
    const sprite = kind < 0 ? dotSprite : crystals[kind]
    const scale = kind < 0 ? r / 2 : 1 // dots keep their own size from one small bitmap
    const cos = Math.cos(angle) * scale
    const sin = Math.sin(angle) * scale
    ctx.globalAlpha = alpha
    ctx.setTransform(cos, sin, -sin, cos, x * dpr, y * dpr)
    ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2)
  }

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    // Theme switch re-bakes the halo (warmer and firmer on ivory, faint on dark).
    ensureSprites()
    const scrollY = window.scrollY
    const rects = [...visible].map((el) => el.getBoundingClientRect())

    for (const f of flakes) {
      const prevY = f.y
      f.y += f.speed * dt
      f.x += Math.sin(now / 1200 + f.phase) * f.sway * dt
      f.angle += f.spin * dt
      const hit = rects.find((rc) => landsOnTop(f.x, prevY, f.y, f.r, rc) && rc.top > 0)
      if (hit) settle(f, f.x, hit.top + scrollY - f.r, true, now)
      else if (f.y + f.r >= h) settle(f, f.x, h - f.r, false, now)
      if (hit || f.y + f.r >= h) Object.assign(f, spawn(true))
      else draw(f.x, f.y, f.r, f.angle, 0.9)
    }
    for (let i = settled.length - 1; i >= 0; i--) {
      const s = settled[i]
      const alpha = fadeAlpha(now - s.born, s.hold, s.fade)
      if (alpha <= 0) settled.splice(i, 1)
      else {
        const y = s.onDoc ? s.y - scrollY : s.y
        if (y > -s.r && y < h + s.r) draw(s.x, y, s.r, s.angle, alpha * 0.9)
      }
    }
  }

  return {
    start() {
      if (raf) return
      canvas.hidden = false
      resize()
      scan()
      scanTimer = window.setInterval(scan, 2000)
      window.addEventListener('resize', onResize)
      last = performance.now()
      raf = requestAnimationFrame(frame)
    },
    stop() {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(resizeRaf)
      raf = 0
      clearInterval(scanTimer)
      window.removeEventListener('resize', onResize)
      io.disconnect()
      visible.clear()
      settled.length = 0
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      canvas.hidden = true
    },
    /** Tab hidden: freeze without losing the state. */
    pause() {
      cancelAnimationFrame(raf)
      raf = 0
      clearInterval(scanTimer)
    },
    resume() {
      if (raf || canvas.hidden) return
      scanTimer = window.setInterval(scan, 2000)
      last = performance.now()
      raf = requestAnimationFrame(frame)
    },
  }
}
