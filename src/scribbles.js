// Touch screens can't hover or draw (touch scrolls), so on phones the page
// draws by itself: now and then a broad-nib scribble writes itself across the
// screen in the drawing ink, holds, fades, and later another one comes.
// Also runs when <html> has the class "marks-auto" (the preview's phone mode).
// Plain JS (no React); scripts/prerender.js inlines a minified copy.

const INK = '#2f521e'
const ANGLE = -0.6 // nib angle, matching the desktop ink

if (typeof window !== 'undefined' && !window.__scribbles) {
  window.__scribbles = true
  const root = document.documentElement
  const touch = matchMedia('(hover: none)')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const rand = (a, b) => a + Math.random() * (b - a)
  const on = () => !document.hidden && !still.matches && (touch.matches || root.classList.contains('marks-auto'))
  let canvas, ctx, W, H, dpr

  function setup() {
    canvas = document.createElement('canvas')
    canvas.className = 'scribble'
    canvas.setAttribute('aria-hidden', 'true')
    document.body.appendChild(canvas)
    ctx = canvas.getContext('2d')
    size()
    addEventListener('resize', size)
  }

  function size() {
    W = innerWidth
    H = innerHeight
    dpr = Math.min(devicePixelRatio || 1, 2)
    canvas.width = W * dpr
    canvas.height = H * dpr
  }

  // Smooth a few control points into a dense polyline.
  function catmull(pts, n = 12) {
    const out = []
    const P = [pts[0], ...pts, pts[pts.length - 1]]
    for (let i = 1; i < P.length - 2; i++) {
      const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]]
      for (let k = 0; k < n; k++) {
        const t = k / n
        const f = (j) =>
          0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t +
            (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t * t * t)
        out.push([f(0), f(1)])
      }
    }
    out.push(pts[pts.length - 1])
    return out
  }

  // Shapes like a quick hand: zigzag peaks, a run of loops, a spiral, a sweep.
  const SHAPES = [
    function zigzag(S) {
      const pts = [[0, 0]]
      const n = 4 + ((Math.random() * 3) | 0)
      let x = 0
      for (let i = 1; i <= n; i++) {
        x += S * rand(0.07, 0.12)
        pts.push([x + rand(-6, 6), i % 2 ? -S * rand(0.18, 0.36) : rand(-8, 8)])
      }
      pts.push([x + S * 0.2, -S * rand(0.02, 0.08)])
      return catmull(pts, 8)
    },
    function loops(S) {
      const a = S * rand(0.035, 0.05)
      const b = S * rand(0.06, 0.09)
      const turns = 2 + Math.random() * 1.5
      const out = []
      for (let t = 0; t <= turns * Math.PI * 2; t += 0.12) out.push([a * t - b * Math.sin(t), -b * Math.cos(t) + b])
      return out
    },
    function spiral(S) {
      const out = []
      const turns = rand(1.8, 2.6)
      const R = S * rand(0.12, 0.18)
      for (let t = 0; t <= 1; t += 0.006) {
        const th = t * turns * Math.PI * 2
        out.push([Math.cos(th) * R * (0.12 + t), Math.sin(th) * R * (0.12 + t) * 0.85])
      }
      const [lx, ly] = out[out.length - 1]
      return out.concat(catmull([[lx, ly], [lx + S * 0.15, ly + S * 0.08], [lx + S * 0.45, ly + S * 0.05]], 16).slice(1))
    },
    function sweep(S) {
      const pts = [[0, 0], [S * 0.2, S * 0.12], [S * 0.5, S * 0.08], [S * 0.62, -S * 0.08], [S * 0.5, -S * 0.16],
        [S * 0.42, -S * 0.02], [S * 0.6, S * 0.1], [S * 0.95, S * 0.04]]
      return catmull(pts.map(([x, y]) => [x + rand(-8, 8), y + rand(-8, 8)]), 10)
    },
  ]

  function nib(a, b, size) {
    const nx = (Math.cos(ANGLE) * size) / 2
    const ny = (Math.sin(ANGLE) * size) / 2
    ctx.beginPath()
    ctx.moveTo(a[0] + nx, a[1] + ny)
    ctx.lineTo(b[0] + nx, b[1] + ny)
    ctx.lineTo(b[0] - nx, b[1] - ny)
    ctx.lineTo(a[0] - nx, a[1] - ny)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }

  // Place a shape on screen (scaled, tilted, maybe mirrored) and write it out.
  async function scribble() {
    const S = Math.min(W, 720) * 1.35
    let pts = SHAPES[(Math.random() * SHAPES.length) | 0](S)
    const tilt = rand(-0.35, 0.35)
    const flip = Math.random() < 0.3 ? -1 : 1
    const [c, s] = [Math.cos(tilt), Math.sin(tilt)]
    pts = pts.map(([x, y]) => [x * c * flip - y * s, x * s * flip + y * c])
    const xs = pts.map((p) => p[0])
    const ys = pts.map((p) => p[1])
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const ox = rand(W * 0.04, Math.max(W * 0.04, W * 0.96 - (x1 - x0))) - x0
    const oy = rand(H * 0.18, Math.max(H * 0.18, H * 0.9 - (y1 - y0))) - y0
    pts = pts.map(([x, y]) => [x + ox, y + oy])

    const size = Math.max(6, Math.min(10, W / 45))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = ctx.strokeStyle = INK
    ctx.lineWidth = 0.8
    ctx.lineJoin = 'round'
    // Write at hand speed: about 900px a second, easing in and out.
    let len = 0
    const seg = pts.slice(1).map((p, i) => (len += Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])))
    const dur = Math.max(700, (len / 900) * 1000)
    let drawn = 0
    const t0 = performance.now()
    await new Promise((done) => {
      function frame(now) {
        const t = Math.min(1, (now - t0) / dur)
        const goal = len * (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
        while (drawn < seg.length && seg[drawn] <= goal) {
          // Taper the last few segments so the stroke lifts off.
          const left = seg.length - drawn
          nib(pts[drawn], pts[drawn + 1], left < 10 ? size * (0.35 + left / 15) : size)
          drawn++
        }
        t < 1 ? requestAnimationFrame(frame) : done()
      }
      requestAnimationFrame(frame)
    })
  }

  async function run() {
    await wait(2800) // after the logo has written itself
    for (;;) {
      if (!on()) {
        await wait(1000)
        continue
      }
      if (!canvas) setup()
      canvas.classList.remove('fade')
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      await scribble()
      if (Math.random() < 0.4) await scribble()
      await wait(1800)
      canvas.classList.add('fade')
      await wait(1100)
      await wait(rand(2500, 5000))
    }
  }

  run()
}
