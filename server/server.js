import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { readPage } from './parser.js'
import { summarize, summarizeVideo } from './ai.js'

const app = express()

process.on('uncaughtException', (e) => console.error('UNCAUGHT:', e))
process.on('unhandledRejection', (e) => console.error('UNHANDLED:', e))
app.use((req, res, next) => {
  console.log(new Date().toLocaleTimeString(), req.method, req.url)
  next()
})

app.set('trust proxy', 1)
const allowedOrigins = process.env.ALLOWED_ORIGIN
  ? process.env.ALLOWED_ORIGIN.split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean)
  : null
app.use(cors({ origin: allowedOrigins?.length ? allowedOrigins : true }))
app.use(express.json({ limit: '1mb' }))

app.use(
  '/api/summarize',
  rateLimit({
    windowMs: 60_000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please wait a minute and try again.' },
  })
)

const cache = new Map()
const HOUR = 60 * 60 * 1000

// returns a clean youtube.com/watch link, or null if it is not a YouTube video
function youtubeUrl(raw) {
  try {
    const u = new URL(raw)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    let id = null
    if (host === 'youtu.be') id = u.pathname.slice(1)
    else if (host === 'youtube.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v')
      else if (/^\/(shorts|embed|live)\//.test(u.pathname)) id = u.pathname.split('/')[2]
    }
    return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube.com/watch?v=${id}` : null
  } catch {
    return null
  }
}

app.get(['/', '/api/health'], (req, res) => {
  res.json({ ok: true, message: 'Nutshell server is running' })
})

// accepts { url } or { text }, and optional mode: auto | summary | study
app.post('/api/summarize', async (req, res) => {
  try {
    const { url, text } = req.body
        const mode = ['summary', 'study'].includes(req.body.mode) ? req.body.mode : 'summary'
    let cacheKey = null
    let data

    if (text) {
      const clean = String(text).replace(/\s+/g, ' ').trim()
      if (clean.length < 200) throw new Error('That text is too short to summarize. Paste a few paragraphs.')
      const page = { title: 'Pasted text', words: clean.split(' ').length, text: clean.slice(0, 30000) }
      const result = await summarize({ ...page, mode })
      data = { words: page.words, source: 'text', ...result, title: result.title || page.title }
    } else if (url) {
      const yt = youtubeUrl(String(url).trim())
      cacheKey = `${mode}|${yt || String(url).trim()}`
      const hit = cache.get(cacheKey)
      if (hit && Date.now() - hit.time < HOUR) return res.json(hit.data)

      if (yt) {
        const result = await summarizeVideo({ url: yt, mode })
        data = { words: 0, source: 'youtube', videoUrl: yt, ...result }
      } else {
        const page = await readPage(String(url).trim())
        const result = await summarize({ ...page, mode })
        data = { words: page.words, source: 'page', ...result, title: page.title || result.title }
      }
    } else {
      throw new Error('Send a link or some text')
    }

    if (cacheKey) {
      if (cache.size >= 200) cache.delete(cache.keys().next().value)
      cache.set(cacheKey, { time: Date.now(), data })
    }
    res.json(data)
  } catch (err) {
    console.error('ERROR:', err)
    res.status(400).json({ error: err.message })
  }
})

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
}

export default app