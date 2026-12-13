// Hand-drawn link marks (shapes in src/flourishes.css). Each link starts with
// a different mark and gets a new random one after every hover, swapped while
// the mark is hidden so the change is never seen.
// Plain JS (no React); scripts/prerender.js inlines a minified copy.

const MARKS = ['flick', 'loop', 'curl', 'wave', 'double', 'loopend', 'loopunder']

if (typeof window !== 'undefined' && !window.__marks) {
  window.__marks = true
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
        if (e.propertyName === 'clip-path' && !a.matches(':hover, :focus-visible')) next(a)
      })
    })
  }

  init()
}
