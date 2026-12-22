import { useEffect, useRef, useState } from 'react'
import { Search, ArrowRight, Sun, Moon, Copy, FileText, Sparkles, Compass, FolderGit2, ExternalLink, Check, X } from 'lucide-react'
import { profile } from '../constants/projects'

export default function CommandPalette({ open, close, projects, theme, toggleTheme, onSelectProject, onOpenResume, onOpenGuide }) {
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const [copied, setCopied] = useState(false)
  const dialog = useRef(null)
  const input = useRef(null)

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (!open) {
      if (el.open) el.close()
      return
    }
    const opener = document.activeElement
    if (el.showModal) el.showModal()
    else el.setAttribute('open', '')
    requestAnimationFrame(() => input.current?.focus({ preventScroll: true }))
    return () => {
      if (el.open) el.close()
      if (opener && typeof opener.focus === 'function' && opener.isConnected) {
        opener.focus({ preventScroll: true })
      }
    }
  }, [open])

  function finish() {
    setQuery('')
    setCursor(0)
    close()
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => { setCopied(false); finish() }, 600)
    } catch {
      finish()
      document.getElementById('contact')?.scrollIntoView()
    }
  }

  const items = [
    { id: 'nav-home', group: 'Navigate', label: 'Home', hint: 'Top of page', icon: Compass, run: () => { finish(); document.getElementById('home')?.scrollIntoView() } },
    { id: 'nav-projects', group: 'Navigate', label: 'Selected projects', hint: 'Browse engineering work', icon: Compass, run: () => { finish(); document.getElementById('projects')?.scrollIntoView() } },
    { id: 'nav-about', group: 'Navigate', label: 'About, education & stack', hint: 'MCA · BCA · Skills', icon: Compass, run: () => { finish(); document.getElementById('about')?.scrollIntoView() } },
    { id: 'nav-contact', group: 'Navigate', label: 'Contact & inbox', hint: profile.email, icon: Compass, run: () => { finish(); document.getElementById('contact')?.scrollIntoView() } },
    ...projects.map(p => ({
      id: 'proj-' + p.repo,
      group: 'Case Studies',
      label: p.name,
      hint: (p.stack || []).join(' · '),
      icon: FolderGit2,
      run: () => { finish(); onSelectProject(p.repo) },
    })),
    { id: 'act-resume', group: 'Actions', label: 'View / Print Resume (CV)', hint: 'Printable single-page sheet', icon: FileText, run: () => { finish(); onOpenResume() } },
    { id: 'act-theme', group: 'Actions', label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme', hint: 'Appearance', icon: theme === 'dark' ? Sun : Moon, run: () => { toggleTheme(); finish() } },
    { id: 'act-copy', group: 'Actions', label: copied ? 'Email copied!' : 'Copy email address', hint: profile.email, icon: copied ? Check : Copy, run: copyEmail },
    { id: 'act-guide', group: 'Actions', label: 'Open Portfolio Guide', hint: 'Ask about projects & skills', icon: Sparkles, run: () => { finish(); onOpenGuide('') } },
    { id: 'ext-gh', group: 'Links', label: 'Open GitHub profile', hint: '@' + profile.login, icon: ExternalLink, run: () => { window.open(profile.github, '_blank', 'noopener,noreferrer'); finish() } },
    { id: 'ext-li', group: 'Links', label: 'Open LinkedIn profile', hint: 'linkedin.com/in/abhilash-r1', icon: ExternalLink, run: () => { window.open(profile.linkedin, '_blank', 'noopener,noreferrer'); finish() } },
  ]

  const needle = query.trim().toLowerCase()
  const filtered = needle
    ? items.filter(it => `${it.group} ${it.label} ${it.hint}`.toLowerCase().includes(needle))
    : items
  const activeIdx = filtered.length ? Math.min(cursor, filtered.length - 1) : -1

  function handleKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (filtered.length) setCursor(c => (c + 1) % filtered.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (filtered.length) setCursor(c => (c - 1 + filtered.length) % filtered.length)
    } else if (e.key === 'Home') {
      e.preventDefault()
      setCursor(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      if (filtered.length) setCursor(filtered.length - 1)
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault()
      filtered[activeIdx].run()
    }
  }

  if (!open) return null

  return (
    <dialog
      className="cmd-dialog"
      ref={dialog}
      aria-label="Command palette"
      onCancel={e => { e.preventDefault(); finish() }}
      onClick={e => { if (e.target === dialog.current) finish() }}
    >
      <div className="cmd-panel" onKeyDown={handleKeyDown}>
        <div className="cmd-input-row">
          <Search size={18} aria-hidden="true" />
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-results"
            aria-activedescendant={activeIdx >= 0 ? filtered[activeIdx].id : undefined}
            placeholder="Jump to a section, project, or action…"
            value={query}
            onChange={e => { setQuery(e.target.value); setCursor(0) }}
          />
          <button type="button" className="icon cmd-close" aria-label="Close command palette" onClick={finish}>
            <X size={18} />
          </button>
        </div>

        <ul id="cmd-results" className="cmd-list" role="listbox" aria-label="Commands">
          {filtered.length === 0 ? (
            <li className="cmd-empty">No matching actions or projects.</li>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon
              const selected = idx === activeIdx
              return (
                <li key={item.id} id={item.id} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    className={selected ? 'cmd-item active' : 'cmd-item'}
                    onMouseEnter={() => setCursor(idx)}
                    onClick={item.run}
                  >
                    <span className="cmd-item-icon" aria-hidden="true"><Icon size={16} /></span>
                    <span className="cmd-item-main">
                      <strong>{item.label}</strong>
                      <small>{item.hint}</small>
                    </span>
                    <span className="cmd-item-group">{item.group}</span>
                    <ArrowRight size={14} className="cmd-arrow" aria-hidden="true" />
                  </button>
                </li>
              )
            })
          )}
        </ul>

        <div className="cmd-foot" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>Enter</kbd> select</span>
          <span><kbd>Esc</kbd> close</span>
        </div>
      </div>
    </dialog>
  )
}
