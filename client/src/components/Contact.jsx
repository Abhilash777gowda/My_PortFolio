import { useEffect, useState } from 'react'
import { ArrowUpRight, Github, Linkedin, Mail, Copy, Check, Send, ShieldCheck, MessageCircle } from 'lucide-react'
import { profile } from '../constants/projects'

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

function newReceipt() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return ''
}

export default function Contact({ emailEnabled, inboxEnabled }) {
  const [state, setState] = useState('')
  const [copied, setCopied] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [statusNote, setStatusNote] = useState('')

  const busy = state === 'sending'
  const serverLive = Boolean(inboxEnabled || emailEnabled) && state !== 'error' && state !== 'draft'

  async function copy(text = profile.email, label = 'Copied') {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(label)
    } catch {
      setCopied('Select the text to copy it.')
    }
    setTimeout(() => setCopied(''), 2600)
  }

  function openMailDraft(name = '', email = '', message = '') {
    const subject = encodeURIComponent(name ? `Portfolio inquiry from ${name}` : 'Portfolio inquiry')
    const body = encodeURIComponent([message, name, email].filter(Boolean).join('\n\n'))
    setState('draft')
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
  }

  async function checkStatus(silent = false) {
    if (!receipt?.token) return
    if (!silent) setStatusNote('Checking…')
    try {
      const res = await fetch(`${API_BASE}/api/contact/status`, {
        headers: { Authorization: `Bearer ${receipt.token}` },
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) throw new Error()
      const ct = res.headers.get('content-type') || ''
      let info
      if (ct.includes('application/json')) {
        info = await res.json()
      } else {
        const reader = res.body?.getReader()
        if (reader) {
          const { value } = await reader.read()
          await reader.cancel()
          const line = new TextDecoder().decode(value).trim().split('\n')[0]
          if (line) info = JSON.parse(line)
        }
      }
      if (info?.readAt) {
        setReceipt(prev => (prev ? { ...prev, readAt: info.readAt } : prev))
        setStatusNote(`Opened by Abhilash on ${new Date(info.readAt).toLocaleString()}`)
      } else if (info?.receivedAt) {
        setStatusNote(`Delivered ${new Date(info.receivedAt).toLocaleString()} · Unread`)
      } else {
        setStatusNote('Delivered to private inbox.')
      }
    } catch {
      if (!silent) setStatusNote('Saved in private inbox (unread).')
    }
  }

  // Real-time read-status polling after sending (stops once opened)
  useEffect(() => {
    if (state !== 'sent' || !receipt?.token || receipt?.readAt) return
    const timer = setInterval(() => {
      checkStatus(true)
    }, 10000)
    return () => clearInterval(timer)
  }, [state, receipt?.token, receipt?.readAt])

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    const clean = {
      name: String(data.name || '').trim(),
      email: String(data.email || '').trim(),
      message: String(data.message || '').trim(),
    }
    if (!clean.name || !clean.email || !clean.message) {
      setState('invalid')
      return
    }
    if (!serverLive) {
      openMailDraft(clean.name, clean.email, clean.message)
      return
    }

    setState('sending')
    setStatusNote('')
    const token = newReceipt()
    try {
      const headers = { 'Content-Type': 'application/json' }
      if (token) headers.Authorization = `Bearer ${token}`
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers,
        body: JSON.stringify(clean),
        signal: AbortSignal.timeout(25000),
      })
      const payload = await res.json().catch(() => null)
      if (!res.ok || !payload?.success) throw new Error()
      setReceipt({
        token: payload.receipt || token,
        receivedAt: payload.receivedAt,
        readAt: payload.readAt,
      })
      setState('sent')
      form.reset()
    } catch {
      setState('error')
    }
  }

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="wrap columns">
        <div>
          <p className="eyebrow">Connect</p>
          <h2 id="contact-title">Get in touch<span className="dot">.</span></h2>
          <p className="copy">
            Open to Software Engineer, Full-Stack, and Applied AI/CV opportunities—or collaborating on web and computer vision projects. Email me directly or send a note to my private inbox.
          </p>
          <div className="contact-email">
            <a href={'mailto:' + profile.email}>
              <Mail size={19} aria-hidden="true" />
              {profile.email}
            </a>
            <button
              className="icon"
              type="button"
              aria-label="Copy email address"
              title="Copy email address"
              onClick={() => copy(profile.email, 'Copied')}
            >
              {copied === 'Copied' ? <Check /> : <Copy />}
            </button>
          </div>
          <span className="copy-status" role="status">{copied}</span>
          <div className="networks">
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              <Linkedin aria-hidden="true" /> LinkedIn <ArrowUpRight aria-hidden="true" />
            </a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              <Github aria-hidden="true" /> GitHub <ArrowUpRight aria-hidden="true" />
            </a>
            <a
              href="https://wa.me/916363486508?text=Hi%20Abhilash%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20connect."
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle aria-hidden="true" /> WhatsApp <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>

        <form
          className="contact-form"
          onSubmit={submit}
          onInput={() => { if (['sent', 'draft', 'invalid'].includes(state)) setState('') }}
        >
          <label>
            Name
            <input name="name" autoComplete="name" required maxLength="90" placeholder="Your name" />
          </label>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" maxLength="180" placeholder="you@example.com" required />
          </label>
          <label className="wide">
            Message
            <textarea name="message" placeholder="Tell me about your role, project, or idea…" rows="4" maxLength="1400" required />
          </label>

          <div className="form-actions wide">
            <button className="btn primary" disabled={busy}>
              {busy ? 'Sending…' : serverLive ? 'Send message' : 'Open email draft'} <Send />
            </button>
            {serverLive && (
              <button
                type="button"
                className="btn"
                onClick={e => {
                  const form = e.currentTarget.closest('form')
                  const d = new FormData(form)
                  openMailDraft(String(d.get('name') || '').trim(), String(d.get('email') || '').trim(), String(d.get('message') || '').trim())
                }}
              >
                Use email app
              </button>
            )}
          </div>

          {state === 'sent' && receipt && (
            <div className="receipt-card wide" role="status">
              <div className="receipt-head">
                <ShieldCheck size={17} aria-hidden="true" />
                <strong>
                  {emailEnabled ? 'Saved to inbox & emailed to Abhilash.' : 'Saved directly to Abhilash’s private inbox.'}
                </strong>
              </div>
              {receipt.token && (
                <div className="receipt-meta">
                  <code>Receipt: {receipt.token.slice(0, 8)}…</code>
                  <button type="button" className="text-btn" onClick={() => copy(receipt.token, 'Receipt copied')}>
                    Copy receipt
                  </button>
                  <button type="button" className="text-btn" onClick={() => checkStatus(false)}>
                    Check read status
                  </button>
                </div>
              )}
              {statusNote && <p className="receipt-status">{statusNote}</p>}
            </div>
          )}

          <p className="hint wide" role="status">
            {state === 'invalid'
              ? 'Please enter your name, a valid email, and a message.'
              : state === 'error'
                ? 'Server delivery unavailable. Click “Open email draft” to send via your email app.'
                : state === 'draft'
                  ? 'Review and send the draft in your email app. If it didn’t open, copy the email address.'
                  : state !== 'sent' && !serverLive
                    ? 'Offline mode: opens a pre-filled draft in your email app.'
                    : ''}
          </p>
        </form>
      </div>
    </section>
  )
}