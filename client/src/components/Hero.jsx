import { ArrowDown, MapPin, Github, Linkedin, FileText } from 'lucide-react'
import { profile } from '../constants/projects'

const highlights = [
  ['MCA · 2026', 'Kristu Jayanti College'],
  ['BCA · 2024', 'Bangalore North Univ.'],
  ['4 Languages', 'EN · KN · TE · HI'],
  ['Full-Stack & AI', 'React · Node · OpenCV'],
]

export default function Hero({ onOpenResume, projectCount }) {
  return (
    <section id="home" className="hero" aria-labelledby="intro">
      <div className="wrap hero-row">
        <div className="hero-copy">
          <p className="status-pill">
            <span className="status-dot" aria-hidden="true" />
            <MapPin size={14} aria-hidden="true" />
            <span>{profile.location}</span>
            <span className="status-sep" aria-hidden="true">·</span>
            <span>{profile.availability}</span>
          </p>

          <h1 id="intro">
            Abhilash R<span className="dot">.</span>
          </h1>
          <p className="role">{profile.role}</p>
          <p className="lead">
            I build full-stack web apps, OpenCV computer vision pipelines, and multilingual NLP tools—from crop guides for farmers to software that grades paper exams from a photo.
          </p>

          <div className="hero-links">
            <a href="#projects" className="btn primary">
              View projects <ArrowDown />
            </a>
            <button type="button" className="btn" onClick={onOpenResume}>
              <FileText size={17} aria-hidden="true" /> Resume / CV
            </button>
            <span className="divider" aria-hidden="true" />
            <a
              href={profile.github}
              className="social"
              aria-label="GitHub profile"
              title="GitHub"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github />
            </a>
            <a
              href={profile.linkedin}
              className="social"
              aria-label="LinkedIn profile"
              title="LinkedIn"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Linkedin />
            </a>
          </div>
        </div>

        <div className="sculpture" aria-hidden="true">
          <div className="dots" />
          <svg className="orbit" viewBox="0 0 600 530" fill="none">
            <g transform="rotate(-23 300 265)" stroke="currentColor">
              <ellipse cx="300" cy="265" rx="299" ry="147" opacity=".48" />
              <ellipse cx="300" cy="265" rx="314" ry="165" strokeDasharray="2 7" opacity=".45" />
              <circle cx="25" cy="207" r="4" fill="#a7a3ff" />
              <circle cx="577" cy="318" r="3.5" fill="#83e8ff" />
            </g>
            <path d="M82 91h14m-7-7v14M502 428h14m-7-7v14M455 52h9m-4.5-4.5v9M71 381h10m-5-5v10" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <picture>
            <source media="(max-width: 680px)" srcSet="/flux-sm.webp" />
            <img
              width="760"
              height="784"
              src="/flux.webp"
              alt=""
              decoding="async"
              fetchPriority="high"
            />
          </picture>
        </div>
      </div>

      <div className="wrap">
        <dl className="hero-strip" aria-label="Profile highlights">
          {highlights.map(([label, sub], i) => (
            <div key={label} className="strip-item">
              <dt>{i === 3 && projectCount ? `${projectCount} Projects` : label}</dt>
              <dd>{sub}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
