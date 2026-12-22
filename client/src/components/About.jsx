import { Braces, Server, ScanLine, Terminal, Briefcase, GraduationCap, Languages, FileText } from 'lucide-react'
import { profile, skills } from '../constants/projects'

const symbols = [Braces, Server, ScanLine, Terminal]

export default function About({ onFilterTech, onOpenResume }) {
  return (
    <section id="about" className="section alt" aria-labelledby="about-title">
      <div className="wrap about-layout">
        <div className="about-story">
          <p className="eyebrow">Background & Craft</p>
          <h2 id="about-title">About me<span className="dot">.</span></h2>
          <p className="copy">
            I’m Abhilash, a developer based in Bengaluru. I like working on the parts of a product that matter in daily use, whether that’s reading a tilted answer sheet with OpenCV or finding a crop guide in Kannada.
          </p>
          <p className="copy">
            My work bridges full-stack web engineering (React, Next.js, Node.js, PostgreSQL) with practical computer vision and multilingual NLP. Away from the keyboard, I’m usually listening to music.
          </p>

          <div className="about-cards">
            <div className="bento-card">
              <div className="bento-head">
                <span className="bento-icon" aria-hidden="true"><Briefcase size={18} /></span>
                <h3>Experience</h3>
              </div>
              <ol className="timeline">
                {profile.experience.map(exp => (
                  <li key={`${exp.company}-${exp.role}`}>
                    <div className="tl-row">
                      <strong>{exp.role}</strong>
                      <span className="tl-period">{exp.period}</span>
                    </div>
                    <p className="tl-inst">{exp.company} · {exp.location}</p>
                    <p className="tl-desc">{exp.summary}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="bento-card">
              <div className="bento-head">
                <span className="bento-icon" aria-hidden="true"><GraduationCap size={18} /></span>
                <h3>Education</h3>
              </div>
              <ol className="timeline">
                {profile.education.map(edu => (
                  <li key={edu.degree}>
                    <div className="tl-row">
                      <strong>{edu.degree}</strong>
                      <span className="tl-period">{edu.period}</span>
                    </div>
                    <p className="tl-inst">{edu.institution}</p>
                    <p className="tl-desc">{edu.summary}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="bento-card bento-compact">
              <div className="bento-head">
                <span className="bento-icon" aria-hidden="true"><Languages size={18} /></span>
                <h3>Languages & Focus</h3>
              </div>
              <p className="bento-note">Multilingual fluency supports localized product design across English and Indian regional languages.</p>
              <ul className="lang-chips" aria-label="Languages spoken">
                {profile.languages.map(lang => <li key={lang}>{lang}</li>)}
              </ul>
              <div className="about-cta-row">
                <button type="button" className="btn small" onClick={onOpenResume}>
                  <FileText size={15} aria-hidden="true" /> View printable Resume / CV
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="skills-bento" aria-label="Technical stack">
          <div className="skills-head">
            <h3>Technical stack</h3>
            <span>Click any tech to filter projects</span>
          </div>
          {skills.map(([area, ...items], i) => {
            const Symbol = symbols[i] || Terminal
            return (
              <div key={area} className="skill-line">
                <div className="skill-meta">
                  <span className="skill-icon" aria-hidden="true"><Symbol size={20} /></span>
                  <h4>{area}</h4>
                </div>
                <div className="skill-chips">
                  {items.map(item => (
                    <button
                      type="button"
                      key={item}
                      className="skill-chip"
                      onClick={() => onFilterTech?.(item)}
                      title={`Filter projects using ${item}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}