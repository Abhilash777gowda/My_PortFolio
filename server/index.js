import 'dotenv/config'
import express from 'express'
import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, constants as zlibConstants, gzipSync } from 'node:zlib'
import { getProjects } from './projectFeed.js'
import chatRoutes from './routes/chat.js'
import contactRoutes from './routes/contact.js'

const mimeByExt = {
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
}

function pickEncoding(req) {
  const accept = String(req.headers['accept-encoding'] || '')
  if (/\bbr\b/i.test(accept)) return 'br'
  if (/\bgzip\b/i.test(accept)) return 'gzip'
  return ''
}

function compressBuffer(buf, algo) {
  if (algo === 'br') {
    return brotliCompressSync(buf, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 5 } })
  }
  return gzipSync(buf, { level: 6 })
}

function sendEncoded(req, res, body, contentType) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body), 'utf8')
  if (contentType) res.setHeader('Content-Type', contentType)
  const algo = req.method === 'GET' && buf.length >= 256 ? pickEncoding(req) : ''
  if (!algo) {
    res.setHeader('Content-Length', buf.length)
    return res.end(buf)
  }
  const encoded = compressBuffer(buf, algo)
  res.setHeader('Content-Encoding', algo)
  res.vary('Accept-Encoding')
  res.setHeader('Content-Length', encoded.length)
  return res.end(encoded)
}

function cacheHeaderFor(file) {
  if (/[\\/]assets[\\/].+-[\w-]{8}\.(css|js)$/.test(file)) {
    return 'public, max-age=31536000, immutable'
  }
  if (/\.(?:woff2|webp|png|svg|webmanifest)$/i.test(file)) {
    return 'public, max-age=604800'
  }
  if (/\.(?:txt|xml)$/i.test(file)) {
    return 'public, max-age=86400'
  }
  return 'public, max-age=0'
}

export const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))

const siteUrl = (process.env.SITE_URL || '').replace(/\/+$/, '')

let cachedHtml = ''
let scriptHashes = []

if (process.env.NODE_ENV === 'production') {
  const indexPath = fileURLToPath(new URL('../client/dist/index.html', import.meta.url))
  try {
    let html = readFileSync(indexPath, 'utf8')
    if (siteUrl) {
      html = html
        .replace('</head>', `<link rel="canonical" href="${siteUrl}/" />\n<meta property="og:url" content="${siteUrl}/" />\n</head>`)
        .replaceAll('content="/og-cover.png"', `content="${siteUrl}/og-cover.png"`)
    }
    cachedHtml = html
    scriptHashes = [...html.matchAll(/<script(?![^>]*\b(?:src|type="application\/ld\+json"))[^>]*>([\s\S]*?)<\/script>/gi)]
      .map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)
  } catch {
    // Allow running before client build when testing non-static routes.
  }
}

const csp = [
  "default-src 'self'",
  `script-src 'self' ${scriptHashes.join(' ')}`.trim(),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self' https://api.github.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ')

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Content-Security-Policy', csp)
  }
  next()
})

app.get('/api/portfolio', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  sendEncoded(req, res, JSON.stringify({
    projects: await getProjects(),
    email: Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS),
    inbox: true,
    chat: Boolean(process.env.OPENAI_API_KEY),
  }), 'application/json; charset=utf-8')
})

app.use('/api/chat', chatRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api', (_req, res) => res.status(404).json({ error: 'Unknown route' }))

if (process.env.NODE_ENV === 'production') {
  const build = path.resolve(fileURLToPath(new URL('../client/dist/', import.meta.url)))
  const staticCache = new Map()

  app.get(['/', '/index.html'], (req, res, next) => {
    if (!cachedHtml) return next()
    res.setHeader('Cache-Control', 'no-cache')
    sendEncoded(req, res, cachedHtml, 'text/html; charset=utf-8')
  })

  if (siteUrl) {
    app.get('/robots.txt', (req, res) => {
      res.setHeader('Cache-Control', 'public, max-age=86400')
      sendEncoded(req, res, `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${siteUrl}/sitemap.xml\n`, 'text/plain; charset=utf-8')
    })
    app.get('/sitemap.xml', (req, res) => {
      res.setHeader('Cache-Control', 'public, max-age=86400')
      sendEncoded(req, res, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`, 'application/xml; charset=utf-8')
    })
  }

  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.headers.range) return next()
    const ext = path.extname(req.path).toLowerCase()
    const mime = mimeByExt[ext]
    const algo = pickEncoding(req)
    if (!mime || !algo) return next()

    const rel = req.path.replace(/^\/+/, '')
    const resolved = path.resolve(build, rel)
    if (!resolved.startsWith(build + path.sep)) return next()

    const cacheKey = `${resolved}:${algo}`
    let entry = staticCache.get(cacheKey)
    if (!entry) {
      try {
        const st = statSync(resolved)
        if (!st.isFile()) return next()
        const raw = readFileSync(resolved)
        if (raw.length < 256) return next()
        const encoded = compressBuffer(raw, algo)
        const etag = `W/"${createHash('sha1').update(encoded).digest('base64url')}"`
        entry = { encoded, etag, cacheControl: cacheHeaderFor(resolved) }
        staticCache.set(cacheKey, entry)
      } catch {
        return next()
      }
    }

    if (req.headers['if-none-match'] === entry.etag) return res.sendStatus(304)
    res.setHeader('Content-Type', mime)
    res.setHeader('Content-Encoding', algo)
    res.setHeader('Cache-Control', entry.cacheControl)
    res.setHeader('ETag', entry.etag)
    res.vary('Accept-Encoding')
    res.setHeader('Content-Length', entry.encoded.length)
    return res.end(entry.encoded)
  })

  app.use(express.static(build, {
    setHeaders(res, file) {
      res.setHeader('Cache-Control', cacheHeaderFor(file))
    },
  }))
} else {
  app.get('/', (_req, res) => res.send('Portfolio API is running.'))
}

const port = Number(process.env.PORT || 5000)
const host = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost')
export const server = app.listen(port, host, () => {
  console.log(`Portfolio listening at http://${host}:${server.address().port}/`)
})