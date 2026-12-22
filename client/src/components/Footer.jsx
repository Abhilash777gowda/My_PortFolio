import { ArrowUp, ArrowUpRight, FileText, Command } from 'lucide-react'
import { profile } from '../constants/projects'

export default function Footer({ onOpenResume, onOpenCommand }) {
  return (
    <footer>
      <div className="wrap foot">
        <span suppressHydrationWarning>© {new Date().getFullYear()} {profile.name} · {profile.location}</span>
        <button type="button" className="foot-btn" onClick={onOpenResume}>
          <FileText size={14} aria-hidden="true" /> Resume
        </button>
        <button type="button" className="foot-btn" onClick={onOpenCommand}>
          <Command size={14} aria-hidden="true" /> Palette
        </button>
        <a href={profile.github} target="_blank" rel="noopener noreferrer">
          GitHub <ArrowUpRight />
        </a>
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn <ArrowUpRight />
        </a>
        <a href="#home">Back to top <ArrowUp /></a>
      </div>
    </footer>
  )
}
