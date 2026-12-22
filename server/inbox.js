import { createHash } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

const digest = token => createHash('sha256').update(token).digest('hex')
const summary = 'id, name, receivedAt, readAt'

export function openInbox(filename) {
  if (!filename) {
    const folder = new URL('../.private/', import.meta.url)
    mkdirSync(folder, { recursive: true, mode: 0o700 })
    filename = fileURLToPath(new URL('inbox.sqlite', folder))
  }
  const db = new DatabaseSync(filename)
  db.exec(`CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY,
    receipt TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    receivedAt TEXT NOT NULL,
    readAt TEXT
  )`)

  const list = db.prepare('SELECT ' + summary + ' FROM messages ORDER BY id DESC')
  const find = db.prepare('SELECT receivedAt, readAt FROM messages WHERE receipt = ?')
  const match = db.prepare('SELECT name, email, message, receivedAt, readAt FROM messages WHERE receipt = ?')
  const insert = db.prepare(`INSERT INTO messages (receipt, name, email, message, receivedAt)
    VALUES (?, ?, ?, ?, ?) RETURNING ` + summary)
  const mark = db.prepare(`UPDATE messages SET readAt = COALESCE(readAt, ?) WHERE id = ?
    RETURNING receipt, email, message, ` + summary)

  return {
    list: () => list.all(),
    status: token => find.get(digest(token)),
    receiptId: digest,
    save(token, { name, email, message }) {
      const hash = digest(token)
      const previous = match.get(hash)
      if (previous) {
        if (name !== previous.name || email !== previous.email || message !== previous.message) return null
        return { status: { receivedAt: previous.receivedAt, readAt: previous.readAt } }
      }
      const item = insert.get(hash, name, email, message, new Date().toISOString())
      return { item, status: { receivedAt: item.receivedAt, readAt: item.readAt } }
    },
    open: id => mark.get(new Date().toISOString(), id),
    close: () => db.close(),
  }
}
