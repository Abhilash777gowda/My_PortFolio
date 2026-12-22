import { useEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Projects from './components/Projects'
import About from './components/About'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Chatbot from './components/Chatbot'
import CommandPalette from './components/CommandPalette'
import ResumeModal from './components/ResumeModal'
import { projects as snapshot, readPublicProjects } from './constants/projects'
import useTheme from './hooks/useTheme'

export default function App() {
  const [feed, setFeed] = useState({ projects: snapshot, email: false, inbox: false, chat: false })
  const [selectedRepo, setSelectedRepo] = useState('')
  const [projectFilter, setProjectFilter] = useState('All')
  const [projectQuery, setProjectQuery] = useState('')
  const [cmdOpen, setCmdOpen] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)
  const chatbotRef = useRef(null)

  const theme = useTheme()

  useEffect(() => {
    if (!['http:', 'https:', 'file:'].includes(location.protocol)) return
    let active = true
    let timer
    const controller = new AbortController()
    async function update() {
      clearTimeout(timer)
      try {
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(6500)])
        if (location.protocol === 'file:') {
          const projects = await readPublicProjects(fetch, signal)
          if (active) setFeed({ projects, email: false, inbox: false, chat: false })
          return
        }
        const res = await fetch('/api/portfolio', { signal })
        if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return
        const state = await res.json()
        if (active && Array.isArray(state.projects)) setFeed(state)
      } catch {
        // Keep the local snapshot when the development server is offline.
      } finally {
        if (active) timer = setTimeout(update, 3600000)
      }
    }
    timer = setTimeout(update, 300)
    return () => { active = false; clearTimeout(timer); controller.abort() }
  }, [])

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setResumeOpen(false)
        setSelectedRepo('')
        setCmdOpen(v => !v)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function handleFilterTech(tech) {
    setProjectFilter('All')
    setProjectQuery(tech)
    document.getElementById('projects')?.scrollIntoView()
  }

  function handleOpenGuide(seed = '') {
    if (seed) chatbotRef.current?.openAndAsk(seed)
    else chatbotRef.current?.open()
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar
        theme={theme.theme}
        toggleTheme={theme.toggleTheme}
        onOpenCommand={() => setCmdOpen(true)}
      />
      <main id="main">
        <Hero
          onOpenResume={() => setResumeOpen(true)}
          projectCount={feed.projects.length}
        />
        <Projects
          projects={feed.projects}
          selected={selectedRepo}
          onSelect={setSelectedRepo}
          filter={projectFilter}
          onFilter={setProjectFilter}
          query={projectQuery}
          onQuery={setProjectQuery}
          onAskGuide={handleOpenGuide}
        />
        <About
          onFilterTech={handleFilterTech}
          onOpenResume={() => setResumeOpen(true)}
        />
        <Contact
          emailEnabled={feed.email}
          inboxEnabled={feed.inbox}
        />
      </main>
      <Footer
        onOpenResume={() => setResumeOpen(true)}
        onOpenCommand={() => setCmdOpen(true)}
      />
      <Chatbot
        ref={chatbotRef}
        projects={feed.projects}
        enabled={feed.chat}
      />
      <CommandPalette
        open={cmdOpen}
        close={() => setCmdOpen(false)}
        projects={feed.projects}
        theme={theme.theme}
        toggleTheme={theme.toggleTheme}
        onSelectProject={repo => {
          setSelectedRepo(repo)
          document.getElementById('projects')?.scrollIntoView()
        }}
        onOpenResume={() => setResumeOpen(true)}
        onOpenGuide={handleOpenGuide}
      />
      <ResumeModal
        open={resumeOpen}
        close={() => setResumeOpen(false)}
        projects={feed.projects}
      />
    </>
  )
}
