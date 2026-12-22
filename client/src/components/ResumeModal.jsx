import { useEffect, useRef } from 'react'
import { X, Printer, Github, Linkedin, Mail, MapPin, ArrowUpRight } from 'lucide-react'
import { profile, skills } from '../constants/projects'

export default function ResumeModal({ open, close, projects }) {
  const dialog = useRef(null)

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
    return () => {
      if (el.open) el.close()
      if (opener && typeof opener.focus === 'function' && opener.isConnected) {
        opener.focus({ preventScroll: true })
      }
    }
  }, [open])

  if (!open) return null

  return (
    <dialog
      className="resume-dialog"
      ref={dialog}
      aria-labelledby="resume-title"
      onCancel={e => { e.preventDefault(); close() }}
      onClick={e => { if (e.target === dialog.current) close() }}
    >
      <div className="resume-bar no-print">
        <span>Curriculum Vitae · {profile.name}</span>
        <div className="resume-bar-actions">
          <button type="button" className="btn small primary" onClick={() => window.print()}>
            <Printer size={15} aria-hidden="true" /> Print / Save PDF
          </button>
          <button type="button" className="icon" aria-label="Close resume" onClick={close}>
            <X />
          </button>
        </div>
      </div>

      <article className="resume-sheet">
        <header className="resume-head">
          <div>
            <h2 id="resume-title">{profile.name}</h2>
            <p className="resume-role">{profile.role}</p>
          </div>
          <ul className="resume-contact">
            <li><MapPin size={14} aria-hidden="true" /> {profile.location}</li>
            <li><Mail size={14} aria-hidden="true" /> <a href={'mailto:' + profile.email}>{profile.email}</a></li>
            <li><Github size={14} aria-hidden="true" /> <a href={profile.github} target="_blank" rel="noopener noreferrer">github.com/{profile.login} <ArrowUpRight size={12} /></a></li>
            <li><Linkedin size={14} aria-hidden="true" /> <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">linkedin.com/in/abhilash-r1 <ArrowUpRight size={12} /></a></li>
          </ul>
        </header>

        <section className="resume-sec">
          <h3>Summary</h3>
          <p>
            Full-stack and AI/vision developer building responsive React & Next.js applications, Express/PostgreSQL backends, OpenCV computer vision pipelines, and multilingual NLP workflows in English, Kannada, Telugu, and Hindi.
          </p>
        </section>

        <section className="resume-sec">
          <h3>Experience</h3>
          <div className="resume-projects">
            {profile.experience.map(exp => (
              <div key={`${exp.company}-${exp.role}`} className="resume-proj">
                <div className="resume-row">
                  <div>
                    <strong>{exp.role}</strong>
                    <span> · {exp.company}</span>
                  </div>
                  <span className="resume-period">{exp.period}</span>
                </div>
                <p>{exp.summary}</p>
                {exp.highlights?.length > 0 && (
                  <ul>
                    {exp.highlights.map(item => <li key={item}>{item}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="resume-sec">
          <h3>Education</h3>
          <div className="resume-edu">
            {profile.education.map(edu => (
              <div key={edu.degree} className="resume-row">
                <div>
                  <strong>{edu.degree}</strong>
                  <span> · {edu.institution}</span>
                </div>
                <span className="resume-period">{edu.period}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="resume-sec">
          <h3>Technical Skills</h3>
          <dl className="resume-skills">
            {skills.map(([area, ...items]) => (
              <div key={area}>
                <dt>{area}</dt>
                <dd>{items.join(', ')}</dd>
              </div>
            ))}
            <div>
              <dt>Languages</dt>
              <dd>{profile.languages.join(', ')}</dd>
            </div>
          </dl>
        </section>

        <section className="resume-sec">
          <h3>Selected Projects</h3>
          <div className="resume-projects">
            {projects.slice(0, 5).map(p => (
              <div key={p.repo} className="resume-proj">
                <div className="resume-row">
                  <strong>{p.name}{p.fork ? ' (Open-source fork)' : ''}</strong>
                  <span className="resume-stack">{(p.stack || []).join(' · ')}</span>
                </div>
                <p>{p.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </article>
    </dialog>
  )
}