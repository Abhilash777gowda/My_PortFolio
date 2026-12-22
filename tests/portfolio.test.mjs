import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mapRepositories, offlineAnswer, profile, projects } from '../client/src/constants/projects.js'
import { makeProjectFeed } from '../server/projectFeed.js'

const row = (name, fields = {}) => ({ name, owner: { login: profile.login }, size: 11, private: false, visibility: 'public', ...fields })
const ready = rows => ({ ok: true, json: async () => rows })

test('lists real projects, preserving case, descriptions and attribution', () => {
  const rows = projects.map(p => row(p.repo, { fork: p.fork || false })).reverse()
  assert.deepEqual(mapRepositories(rows).map(p => p.url), projects.map(p => p.url))
  assert.equal(mapRepositories(rows).find(p => p.fork).upstream, 'https://github.com/mavlink/qgroundcontrol')
  assert.equal(profile.linkedin, 'https://www.linkedin.com/in/abhilash-r1')
  assert.equal(mapRepositories([]).length, 0)
})

test('adds new repositories and excludes profile, private, empty and external entries', () => {
  const good = row('NewDemo', { description: 'A new public project.', language: 'TypeScript' })
  const rows = [row('private', { private: true }), row('empty', { size: 0 }), row('archived', { archived: true }), row('test', { owner: { login: 'another-user' } }), row('.github'), row(profile.login), row('bad/path'), good]
  const result = mapRepositories(rows)
  assert.equal(result.length, 1)
  assert.equal(result[0].url, profile.github + '/NewDemo')
  assert.equal(result[0].summary, good.description)
  assert.equal(result[0].group, 'Web')
})

test('deduplicates refresh requests, updates after an hour and keeps good data on failure', async () => {
  let time = 0, calls = 0
  const feed = makeProjectFeed(async () => { calls++; if (calls === 3) throw Error('offline'); return ready([row('repo-' + calls)]) }, () => time)
  const [a, b] = await Promise.all([feed(), feed()])
  assert.equal(calls, 1)
  assert.equal(a, b)
  time = 3599999
  assert.equal((await feed())[0].name, 'repo-1')
  time++
  assert.equal((await feed())[0].name, 'repo-2')
  time += 3600000
  assert.equal((await feed())[0].name, 'repo-2')
  assert.equal((await feed())[0].name, 'repo-2')
  assert.equal(calls, 3)
  assert.deepEqual(await makeProjectFeed(async () => ({ ok: false }))(), projects)
})

test('paginates without leaking non-public metadata', async () => {
  let count = 0
  const feed = makeProjectFeed(async url => {
    assert.equal(url.hostname, 'api.github.com')
    count++
    return ready(count === 1 ? Array.from({ length: 100 }, (_, i) => row('repo' + i)) : [row('last')])
  })
  assert.equal((await feed()).length, 101)
  assert.equal(count, 2)
})

test('guide answers from project list, education, languages, and LinkedIn URL', () => {
  assert.match(offlineAnswer('Show your projects', projects), /OMR Scanner/)
  assert.match(offlineAnswer('Tell me about KrishiCare', projects), /pickup/)
  assert.match(offlineAnswer('LinkedIn', projects), /linkedin.com\/in\/abhilash-r1/)
  assert.match(offlineAnswer('Education', projects), /Kristu Jayanti College/)
  assert.match(offlineAnswer('What languages do you speak?', projects), /Kannada/)
})

test('local page, SEO assets, prerendered markup, security headers, API, and inbox work without credentials', async t => {
  Object.assign(process.env, {
    PORT: '0',
    HOST: '127.0.0.1',
    NODE_ENV: 'production',
    CONTACT_DB: ':memory:',
    EMAIL_USER: '',
    EMAIL_PASS: '',
    OPENAI_API_KEY: '',
  })
  const realFetch = globalThis.fetch
  globalThis.fetch = async url => { throw new Error('External requests disabled for integration tests ' + url) }
  t.after(() => { globalThis.fetch = realFetch })

  const { server } = await import('../server/index.js')
  if (!server.listening) await once(server, 'listening')
  t.after(() => server.close())

  const base = 'http://127.0.0.1:' + server.address().port
  const query = (path, body, extraHeaders = {}) => realFetch(base + path, body
    ? { method: 'POST', headers: { 'Content-Type': 'application/json', ...extraHeaders }, body: JSON.stringify(body) }
    : { headers: extraHeaders })

  const page = await query('/')
  assert.equal(page.status, 200)
  assert.equal(page.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(page.headers.get('x-frame-options'), 'SAMEORIGIN')
  assert.match(page.headers.get('content-security-policy') || '', /script-src 'self' 'sha256-/)
  assert.ok(['br', 'gzip'].includes(page.headers.get('content-encoding')))

  const html = await page.text()
  assert.match(html, /Abhilash R/)
  assert.match(html, /property="og:title"/)
  assert.match(html, /application\/ld\+json/)
  assert.match(html, /OMR Scanner/)
  assert.match(html, /Kristu Jayanti College/)

  for (const path of [...html.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g)].map(m => m[1])
    .concat(['/flux.webp', '/flux-sm.webp', '/og-cover.png', '/icon-192.png', '/apple-touch-icon.png', '/inter.woff2', '/mark.svg', '/robots.txt', '/sitemap.xml', '/manifest.webmanifest', '/llms.txt'])) {
    const response = await query(path)
    assert.equal(response.status, 200, `Expected 200 for ${path}`)
    assert.ok((await response.arrayBuffer()).byteLength > 20, `Expected non-empty body for ${path}`)
  }

  const data = await (await query('/api/portfolio')).json()
  assert.equal(data.projects.length, 5)
  assert.equal(data.email, false)
  assert.equal(data.inbox, true)
  assert.equal(data.chat, false)

  assert.equal((await query('/api/chat', {})).status, 400)
  assert.equal((await (await query('/api/chat', { message: 'skills' })).json()).mode, 'guide')

  assert.equal((await query('/api/contact', {})).status, 400)
  const receipt = '123e4567-e89b-42d3-a456-426614174000'
  const payload = { email: 'test@example.org', message: 'Offline test', name: 'Test' }
  const first = await query('/api/contact', payload, { Authorization: `Bearer ${receipt}` })
  assert.equal(first.status, 201)
  const firstJson = await first.json()
  assert.equal(firstJson.success, true)
  assert.equal(firstJson.receipt, receipt)

  const retry = await query('/api/contact', payload, { Authorization: `Bearer ${receipt}` })
  assert.equal(retry.status, 200)
  assert.equal((await query('/api/contact', { ...payload, message: 'Changed body' }, { Authorization: `Bearer ${receipt}` })).status, 409)
})
