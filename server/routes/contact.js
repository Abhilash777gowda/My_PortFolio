import express from 'express'
import nodemailer from 'nodemailer'
import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { openInbox } from '../inbox.js'

const router = express.Router()
const inbox = openInbox(process.env.CONTACT_DB)

// Use a persistent OWNER_KEY in production env vars so restarts don't change it
export const ownerKey = process.env.OWNER_KEY || randomBytes(32).toString('hex')

const CONTACT_TO = process.env.CONTACT_TO || process.env.EMAIL_USER || 'abhilashgowda052003@gmail.com'
const bearer = req => /^Bearer ([\w-]+)$/.exec(req.get('Authorization'))?.[1]
const receiptPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const viewers = new Set()
const waiting = new Map()

router.use((_req, res, next) => {
  res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  next()
})

router.get('/', (_req, res) => res.json({ live: true }))

// Newline-delimited JSON stream for real-time updates
function subscribe(res, clients, initial, cleanup) {
  res.set({
    'Content-Type': 'application/x-ndjson',
    'X-Accel-Buffering': 'no',
    Connection: 'keep-alive',
  })
  const keepalive = setInterval(() => res.write('\n'), 15000)
  clients.add(res)
  res.once('close', () => {
    clearInterval(keepalive)
    clients.delete(res)
    if (!clients.size) cleanup?.()
  })
  res.write(JSON.stringify(initial) + '\n')
}

function notifyOwner(item) {
  const event = JSON.stringify({ item }) + '\n'
  for (const client of viewers) client.write(event)
}

router.get('/status', (req, res) => {
  const token = bearer(req)
  if (!receiptPattern.test(token)) return res.sendStatus(401)
  const status = inbox.status(token)
  if (!status) return res.sendStatus(404)
  if (status.readAt) return res.json(status)
  const id = inbox.receiptId(token)
  if (!waiting.has(id)) waiting.set(id, new Set())
  subscribe(res, waiting.get(id), status, () => waiting.delete(id))
})

router.use('/inbox', (req, res, next) => {
  const key = bearer(req)
  if (!key || key.length !== ownerKey.length || !timingSafeEqual(Buffer.from(key), Buffer.from(ownerKey))) {
    return res.sendStatus(401)
  }
  next()
})

router.get('/inbox', (_req, res) => subscribe(res, viewers, { items: inbox.list() }))

router.post('/inbox/:id/open', (req, res) => {
  if (!/^[1-9]\d{0,14}$/.test(req.params.id)) return res.sendStatus(400)
  const row = inbox.open(Number(req.params.id))
  if (!row) return res.sendStatus(404)
  const { receipt, email, message, ...item } = row
  notifyOwner(item)
  for (const client of waiting.get(receipt) || []) {
    client.end(JSON.stringify({ receivedAt: item.receivedAt, readAt: item.readAt }) + '\n')
  }
  res.json({ ...item, email, message })
})

router.post('/', (req, res) => {
  const { name, email, message } = req.body || {}
  if (
    ![name, email, message].every(v => typeof v === 'string' && v.trim() && !v.includes('\0')) ||
    name.length > 90 ||
    email.length > 180 ||
    message.length > 1400 ||
    !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) ||
    /[\r\n]/.test(name)
  ) {
    return res.status(400).json({ success: false, message: 'Please check your name, email and message.' })
  }

  // The same receipt on a network retry must never create a second message.
  const token = req.get('Authorization') ? bearer(req) : randomUUID()
  if (!receiptPattern.test(token)) return res.sendStatus(400)
  const content = { name: name.trim(), email, message: message.trim() }
  const result = inbox.save(token, content)
  if (!result) return res.sendStatus(409)

  res.status(result.item ? 201 : 200).json({ success: true, receipt: token, ...result.status })
  if (result.item) {
    notifyOwner(result.item)
    sendCopy(content).catch(err => console.warn('Email copy unavailable:', err?.message || err))
  }
})

async function sendCopy({ name, email, message }) {
  const apiKey = process.env.RESEND_API_KEY
  if (apiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Portfolio <onboarding@resend.dev>',
        to: [CONTACT_TO],
        reply_to: email,
        subject: `Portfolio inquiry from ${name}`,
        text: `${message}\n\n${name}\n${email}`,
      }),
    })
    if (!res.ok) {
      const body = await res.text()
      throw new Error(`Resend ${res.status}: ${body}`)
    }
    return
  }

  const { EMAIL_USER: user, EMAIL_PASS: pass } = process.env
  if (!user || !pass) return
  const transport = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
    connectionTimeout: 8000,
    socketTimeout: 12000,
  })
  await transport.sendMail({
    from: user,
    replyTo: email,
    to: CONTACT_TO,
    subject: 'Portfolio inquiry from ' + name,
    text: `${message}\n\n${name}\n${email}`,
  })
}
router.use((_error, _req, res, _next) => {
  if (!res.headersSent) res.status(500).json({ success: false, message: 'Inbox unavailable.' })
  else res.end()
})

export default router