import { useState, useEffect, useRef } from 'react'
import { Menu, X, Sun, Moon, ArrowUpRight, Search } from 'lucide-react'

const sections = ['home', 'projects', 'about', 'contact']

export default function Navbar({ theme, toggleTheme, onOpenCommand }) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('home')
  const toggle = useRef(null)
  const header = useRef(null)
  const progress = useRef(null)

  useEffect(() => {
    const nodes = sections.map(id => document.getElementById(id)).filter(Boolean)
    let frame = 0
    function track() {
      frame = 0
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0
      if (progress.current) progress.current.style.transform = `scaleX(${ratio})`
      const last = maxScroll > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
      setCurrent(last ? 'contact' : nodes.filter(n => n.getBoundingClientRect().top < window.innerHeight * 0.38).at(-1)?.id || 'home')
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(track) }
    function outside(e) { if (!header.current?.contains(e.target)) setOpen(false) }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      document.removeEventListener('pointerdown', outside)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <header
      className="header"
      ref={header}
      onKeyDown={e => {
        if (e.key === 'Escape' && open) {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <div className="wrap header-row">
        <a href="#home" className="brand" onClick={() => setOpen(false)} aria-label="Abhilash R, home">
          <svg width="39" height="36" viewBox="0 0 44 36" fill="none" aria-hidden="true">
            <path d="M1 32L15.8 4H21L34.5 32H27.6L18.2 12.1L8 32H1Z" fill="currentColor" />
            <path d="M23 4H33C45.4 4 46.6 20 36 22L43 32H36.6L28 18H32.8C38.9 18 38.5 9.6 32.8 9.6H25.6Z" fill="var(--accent)" />
            <path d="M12.6 32L18.2 21L23.2 32Z" fill="var(--accent)" />
          </svg>
          <span>Abhilash R<span className="dot">.</span></span>
        </a>

        <nav id="navigation" aria-label="Main" className={open ? 'show-nav' : ''}>
          {sections.map(id => (
            <a
              key={id}
              href={'#' + id}
              aria-current={current === id ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {id[0].toUpperCase() + id.slice(1)}
            </a>
          ))}
        </nav>

        <div className="actions">
          <button
            type="button"
            className="cmd-trigger"
            aria-label="Open command palette (Ctrl+K)"
            title="Command palette (Ctrl+K)"
            onClick={() => { setOpen(false); onOpenCommand?.() }}
          >
            <Search size={15} aria-hidden="true" />
            <span className="cmd-label">Search</span>
            <kbd className="kbd">Ctrl K</kbd>
          </button>

          <button
            type="button"
            className="icon theme-btn"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun /> : <Moon />}
          </button>

          <a className="btn small" href="#contact" onClick={() => setOpen(false)}>
            Let’s talk <ArrowUpRight />
          </a>

          <button
            type="button"
            className="icon menu"
            ref={toggle}
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls="navigation"
            onClick={() => setOpen(v => !v)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <div className="scroll-bar" ref={progress} aria-hidden="true" />
    </header>
  )
}
