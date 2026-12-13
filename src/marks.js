// Hand-drawn link marks (shapes in src/flourishes.css). Each link starts with
// a different mark and gets a new random one after every hover, swapped while
// the mark is hidden so the change is never seen.
//
// On touch screens there is no hover, so now and then a link in view draws
// its mark by itself, holds it, fades it out, and later another one draws.
// Plain JS (no React); scripts/prerender.js inlines a minified copy.

const MARKS = ['flick', 'loop', 'curl', 'wave', 'double', 'loopend', 'loopunder']

if (typeof window !== 'undefined' && !window.__marks) {
  window.__marks = true
  const root = document.documentElement
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const touch = matchMedia('(hover: none)')
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  let links = []

  const markOf = (a) => (a.className.match(/\bf-([a-z]+)/) || [])[1]
  const setMark = (a, m) => (a.className = a.className.replace(/\bf-[a-z]+/, 'f-' + m))
  const next = (a) => {
    const cur = markOf(a)
    let m
    do m = MARKS[(Math.random() * MARKS.length) | 0]
    while (m === cur)
    setMark(a, m)
  }

  function init() {
    links = [...document.querySelectorAll('a.flourish')]
    if (!links.length) return setTimeout(init, 50) // dev: React has not rendered yet
    // Shuffle so neighbouring links start with different marks.
    const order = [...MARKS].sort(() => Math.random() - 0.5)
    links.forEach((a, i) => {
      setMark(a, order[i % order.length])
      a.addEventListener('transitionend', (e) => {
        if (e.propertyName === 'clip-path' && !a.matches(':hover, :focus-visible, .mark-on')) next(a)
      })
    })
    auto()
  }

  // Touch screens (or the preview's phone mode): draw, hold, fade, rest.
  async function auto() {
    let last
    for (;;) {
      await wait(2600 + Math.random() * 2600)
      if (document.hidden || still.matches || !(touch.matches || root.classList.contains('marks-auto'))) continue
      const seen = links.filter((a) => {
        const r = a.getBoundingClientRect()
        return r.bottom > 0 && r.top < innerHeight && a !== last
      })
      if (!seen.length) continue
      const a = (last = seen[(Math.random() * seen.length) | 0])
      next(a)
      await wait(30) // let the new mark settle before drawing it
      a.classList.add('mark-on')
      await wait(1900)
      a.classList.add('mark-fade')
      await wait(900)
      a.classList.remove('mark-on') // retracts while invisible
      await wait(400)
      a.classList.remove('mark-fade')
    }
  }

  init()
}
