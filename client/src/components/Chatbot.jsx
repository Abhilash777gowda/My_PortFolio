import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Send, Sparkles, X } from 'lucide-react'
import { offlineAnswer } from '../constants/projects'

const Chatbot = forwardRef(function Chatbot({ projects, enabled }, ref) {
  const [open, setOpen] = useState(false)
  const [history, setHistory] = useState([])
  const [busy, setBusy] = useState(false)
  const input = useRef(null)
  const feed = useRef(null)
  const trigger = useRef(null)

  function close() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  async function ask(raw) {
    const message = String(raw || '').trim()
    if (!message || busy) return
    if (input.current) input.current.value = ''
    setHistory(prev => [...prev, { message, user: true }])
    setBusy(true)
    let answer = ''
    if (enabled) {
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message }),
          signal: AbortSignal.timeout(14000),
        })
        if (res.ok) answer = (await res.json()).reply
      } catch { /* The project guide also works offline. */ }
    }
    setHistory(prev => [...prev, { message: answer || offlineAnswer(message, projects) }])
    setBusy(false)
  }

  useImperativeHandle(ref, () => ({
    open() {
      setOpen(true)
    },
    openAndAsk(q) {
      setOpen(true)
      if (q) ask(q)
    },
  }))

  useEffect(() => {
    if (open) {
      input.current?.focus({ preventScroll: true })
      if (feed.current) feed.current.scrollTop = feed.current.scrollHeight
    }
  }, [open, history])

  return (
    <div className="assistant" onKeyDown={e => { if (e.key === 'Escape' && open) close() }}>
      <button
        type="button"
        ref={trigger}
        className="chat-toggle"
        title="Ask about Abhilash"
        aria-label={open ? 'Hide project guide' : 'Ask about Abhilash'}
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
      >
        {open ? <X /> : <Sparkles />}
      </button>

      {open && (
        <section className="chat-box" role="dialog" aria-modal="false" aria-label="Abhilash’s project guide">
          <div className="chat-heading">
            <Sparkles size={18} aria-hidden="true" />
            <span>{enabled ? 'Abhibot' : 'Portfolio guide'}</span>
            <button type="button" className="icon" onClick={close} aria-label="Close guide">
              <X />
            </button>
          </div>

          <div className="chat-prompts">
            <p className="chat-intro">Ask about Abhilash’s projects, stack, education, or languages.</p>
            <div className="suggestions" role="group" aria-label="Quick questions">
              {['Projects', 'Tech stack', 'Education', 'Languages', 'OMR Scanner', 'Contact'].map(q => (
                <button type="button" key={q} disabled={busy} onClick={() => ask(q)}>{q}</button>
              ))}
            </div>
          </div>

          <div ref={feed} className="messages" role="log" aria-live="polite" aria-relevant="additions">
            {history.map((h, i) => (
              <p key={i} className={h.user ? 'mine' : ''}>{h.message}</p>
            ))}
            {busy && <span className="chat-thinking">Thinking…</span>}
          </div>

          <form onSubmit={e => { e.preventDefault(); ask(input.current.value) }}>
            <input ref={input} maxLength="500" aria-label="Ask a question" placeholder="Ask a question…" required />
            <button className="icon" aria-label="Send question" disabled={busy}><Send /></button>
          </form>
        </section>
      )}
    </div>
  )
})

export default Chatbot
