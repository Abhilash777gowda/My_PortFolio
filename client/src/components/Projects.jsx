import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Github, GitFork, X, ArrowRight, Check, Search, Sparkles, Star } from 'lucide-react'
import { profile } from '../constants/projects'
import Artwork from './Artwork'

function Tags({ project }) {
  return (
    <ul className="tags" aria-label="Technologies">
      {project.stack.map(s => <li key={s}>{s}</li>)}
    </ul>
  )
}

function CaseStudy({ project: p, close, onAskGuide }) {
  const dialog = useRef(null)

  useEffect(() => {
    const opener = document.activeElement
    const el = dialog.current
    if (el?.showModal) el.showModal()
    else el?.setAttribute('open', '')
    return () => {
      el?.close?.()
      if (opener && typeof opener.focus === 'function' && opener.isConnected) {
        opener.focus({ preventScroll: true })
      }
    }
  }, [])

  return (
    <dialog
      className="detail"
      ref={dialog}
      aria-labelledby="project-name"
      onCancel={e => { e.preventDefault(); close() }}
      onClick={e => { if (e.target === dialog.current) close() }}
    >
      <article>
        <button type="button" className="icon dismiss" aria-label="Close project case study" onClick={close}>
          <X />
        </button>
        <Artwork kind={p.art} />
        <div className="detail-body">
          <div className="detail-meta">
            <p className="eyebrow">{p.fork ? 'Open-source fork' : (p.tagline || p.group)}</p>
            {p.stars > 0 && (
              <span className="repo-stat" aria-label={`${p.stars} GitHub stars`}>
                <Star size={13} aria-hidden="true" /> {p.stars}
              </span>
            )}
          </div>
          <h3 id="project-name">{p.name}</h3>
          <Tags project={p} />

          <p className="copy">{p.detail}</p>

          {(p.problem || p.approach) && (
            <div className="case-grid">
              {p.problem && (
                <div className="case-box">
                  <h4>Problem</h4>
                  <p>{p.problem}</p>
                </div>
              )}
              {p.approach && (
                <div className="case-box">
                  <h4>Architecture &amp; Approach</h4>
                  <p>{p.approach}</p>
                </div>
              )}
            </div>
          )}

          {p.pipeline?.length > 0 && (
            <div className="pipeline-wrap">
              <h4>System flow</h4>
              <ol className="pipeline">
                {p.pipeline.map(([step, note], idx) => (
                  <li key={step}>
                    <span className="step-num" aria-hidden="true">0{idx + 1}</span>
                    <strong>{step}</strong>
                    <span>{note}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {p.stackNotes?.length > 0 && (
            <div className="stack-roles">
              <h4>Stack breakdown</h4>
              <dl>
                {p.stackNotes.map(([tech, role]) => (
                  <div key={tech}>
                    <dt>{tech}</dt>
                    <dd>{role}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {p.features?.length > 0 && (
            <div className="features-wrap">
              <h4>Key capabilities</h4>
              <ul className="features">
                {p.features.map(f => (
                  <li key={f}>
                    <Check size={16} aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="detail-actions">
            <a className="btn primary" href={p.url} target="_blank" rel="noopener noreferrer">
              <Github /> View code
            </a>
            {p.demo && (
              <a className="btn" href={p.demo} target="_blank" rel="noopener noreferrer">
                Live site <ArrowUpRight />
              </a>
            )}
            {p.upstream && (
              <a className="btn" href={p.upstream} target="_blank" rel="noopener noreferrer">
                Original project <ArrowUpRight />
              </a>
            )}
            {onAskGuide && (
              <button
                type="button"
                className="btn"
                onClick={() => { close(); onAskGuide(`Tell me about ${p.name}`) }}
              >
                <Sparkles size={16} aria-hidden="true" /> Ask guide
              </button>
            )}
          </div>
        </div>
      </article>
    </dialog>
  )
}

export default function Projects({ projects, selected, onSelect, filter, onFilter, query, onQuery, onAskGuide }) {
  const [localFilter, setLocalFilter] = useState('All')
  const [localSelected, setLocalSelected] = useState('')
  const [localQuery, setLocalQuery] = useState('')

  const activeFilter = filter ?? localFilter
  const setFilter = onFilter ?? setLocalFilter
  const selectedRepo = selected ?? localSelected
  const setSelectedRepo = onSelect ?? setLocalSelected
  const searchQuery = query ?? localQuery
  const setSearchQuery = onQuery ?? setLocalQuery

  const categories = ['All', ...new Set(projects.map(p => p.group))]
  const active = categories.includes(activeFilter) ? activeFilter : 'All'
  const needle = searchQuery.trim().toLowerCase()

  const shown = projects.filter(p => {
    if (active !== 'All' && p.group !== active) return false
    if (!needle) return true
    const haystack = [p.name, p.repo, p.tagline, p.summary, p.group, ...(p.stack || [])].join(' ').toLowerCase()
    return haystack.includes(needle)
  })

  const detail = projects.find(p => p.repo === selectedRepo)

  function moveSpotlight(e) {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  return (
    <section className="section projects" id="projects" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">Engineering work</p>
            <h2 id="projects-title">Selected projects<span className="dot">.</span></h2>
          </div>

          <div className="projects-controls">
            <div className="filters" role="group" aria-label="Filter projects by category">
              {categories.map(group => (
                <button
                  type="button"
                  key={group}
                  onClick={() => setFilter(group)}
                  aria-pressed={group === active}
                >
                  {group}
                </button>
              ))}
            </div>

            <div className="project-search">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Filter by stack or name…"
                aria-label="Filter projects by name or technology"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="clear-search"
                  aria-label="Clear project search"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        <p className="sr-only" role="status">
          {shown.length} {shown.length === 1 ? 'project' : 'projects'} in {active}
          {needle ? ` matching ${searchQuery}` : ''}
        </p>

        {shown.length === 0 ? (
          <div className="empty-projects">
            <p>No projects match “{searchQuery}” in {active}.</p>
            <button
              type="button"
              className="btn small"
              onClick={() => { setFilter('All'); setSearchQuery('') }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="cards">
            {shown.map(p => (
              <article className="card" key={p.repo} onPointerMove={moveSpotlight}>
                <div className="art-frame">
                  <Artwork kind={p.art} />
                  {p.demo ? (
                    <span className="card-badge live">Live Demo</span>
                  ) : p.fork ? (
                    <span className="card-badge fork-badge"><GitFork size={12} aria-hidden="true" /> Fork</span>
                  ) : (
                    <span className="card-badge">{p.group}</span>
                  )}
                </div>

                <div className="card-body">
                  <div className="card-head">
                    <h3>
                      <button
                        type="button"
                        className="open-card"
                        onClick={() => setSelectedRepo(p.repo)}
                        aria-haspopup="dialog"
                      >
                        {p.name}
                      </button>
                    </h3>
                    <ArrowUpRight className="corner" size={21} aria-hidden="true" />
                  </div>
                  {p.tagline && <p className="card-tagline">{p.tagline}</p>}
                  <p className="card-summary">{p.summary}</p>
                  <Tags project={p} />
                  <div className="card-links">
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`GitHub source for ${p.name}`}
                    >
                      <Github /> Code
                    </a>
                    {p.demo && (
                      <a href={p.demo} target="_blank" rel="noopener noreferrer">
                        Live site <ArrowUpRight />
                      </a>
                    )}
                    <span className="case-cue" aria-hidden="true">
                      Case study <ArrowRight />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <a
          className="link repos"
          href={profile.github + '?tab=repositories'}
          target="_blank"
          rel="noopener noreferrer"
        >
          All repositories on GitHub <ArrowUpRight />
        </a>

        {detail && (
          <CaseStudy
            project={detail}
            close={() => setSelectedRepo('')}
            onAskGuide={onAskGuide}
          />
        )}
      </div>
    </section>
  )
}
