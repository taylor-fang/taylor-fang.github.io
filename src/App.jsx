import '@fontsource-variable/manrope/wght.css'
import './styles.css'
import './flourishes.css'
import logo from './logo-strokes.json'

// Strawberry Hill, Golden Gate Park
const COORDS = { lat: 37.7686, lng: -122.4754 }

const LINKS = [
  { label: 'Twitter', href: 'https://x.com/teafang' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tfang15/' },
  { label: 'GitHub', href: 'https://github.com/taylor-fang' },
]

function toDMS(value, pos, neg) {
  const abs = Math.abs(value)
  let deg = Math.floor(abs)
  let min = Math.floor((abs - deg) * 60)
  let sec = Math.round(((abs - deg) * 60 - min) * 60)
  if (sec === 60) [sec, min] = [0, min + 1]
  if (min === 60) [min, deg] = [0, deg + 1]
  const pad = (n) => String(n).padStart(2, '0')
  return `${deg}°${pad(min)}′${pad(sec)}″ ${value >= 0 ? pos : neg}`
}

function formatCoords({ lat, lng }) {
  return `${toDMS(lat, 'N', 'S')}, ${toDMS(lng, 'E', 'W')}`
}

// The handwritten logo "writes itself": the raster logo is revealed through a
// mask of strokes traced along its centerlines (scripts/trace-logo.py), each
// drawn in sequence at a constant pen speed. Pure CSS, runs once on load.
const PEN_SPEED = 3200 // px per second, in logo coordinates
const PEN_LIFT = 0.02 // seconds between strokes
const START = 0.15

function Signature() {
  let t = START
  const strokes = logo.strokes.map((s) => {
    const dur = s.len / PEN_SPEED
    const style = { '--len': s.len, '--dur': `${dur.toFixed(3)}s`, '--delay': `${t.toFixed(3)}s` }
    t += dur + PEN_LIFT
    return <path key={s.d} d={s.d} style={style} />
  })
  return (
    <svg className="signature" viewBox={`0 0 ${logo.w} ${logo.h}`} role="img" aria-label="Taylor Fang">
      <mask id="signature-ink" maskUnits="userSpaceOnUse" x="0" y="0" width={logo.w} height={logo.h}>
        <g fill="none" stroke="#fff" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round">
          {strokes}
        </g>
      </mask>
      <image href="/logo.webp" width={logo.w} height={logo.h} mask="url(#signature-ink)" />
    </svg>
  )
}

function Header() {
  return (
    <header className="site-header">
      {/* Not a link: it's a one-page site, and a stray click would reload and erase the ink. */}
      <div className="logo">
        <Signature />
      </div>
      <div className="nav-group">
        <div className="nav-col nav-col-right">
          <span>San Francisco, CA</span>
          <span className="coords">{formatCoords(COORDS)}</span>
        </div>
      </div>
    </header>
  )
}

// External link with a hand-drawn hover mark. The mark is chosen at random
// in the browser (src/marks.js); flick is the no-JS fallback.
function Ink({ href, children }) {
  return (
    <a className="flourish f-flick" href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

export default function App() {
  return (
    <>
      <Header />
      <main className="intro">
        <p>
          I’m Taylor, a writer based in San Francisco. I work at General Translation on our{' '}
          <Ink href="https://generaltranslation.com/en-US/blog">
            blog
          </Ink>{' '}
          and{' '}
          <Ink href="https://generaltranslation.com/atlas">
            magazine
          </Ink>
          .
        </p>
        <p>
          I’m originally from a <span className="nowrap">mountain-town</span> in Utah. I studied English &amp; CS at Harvard.
        </p>
        <p>
          I like drawing, design, and{' '}
          <Ink href="https://grand-advent-hotel.vercel.app">handmade software</Ink>. I made a writing surface called{' '}
          <Ink href="https://paperwrite.space">Paper</Ink>. I also make{' '}
          <Ink href="https://poets.org/2023-lieu-watching-news">poems</Ink> (going the{' '}
          <Ink href="https://www.imls.gov/news/five-students-selected-countrys-most-prestigious-youth-poetry-honor">
            years
          </Ink>
          ).
        </p>
      </main>
      <footer className="contact" aria-label="Contact">
        <span data-no-ink>taylor.fang15[at]gmail.com</span>
        {LINKS.map(({ label, href }) => (
          <Ink key={label} href={href}>
            {label}
          </Ink>
        ))}
      </footer>
    </>
  )
}
