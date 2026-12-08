import { JSDOM } from 'jsdom'
import { Readability } from '@mozilla/readability'

export async function readPage(url) {
  // only allow normal web links
  const u = new URL(url)
  if (!['http:', 'https:'].includes(u.protocol)) {
    throw new Error('Only http and https links are allowed')
  }

  // download the page, like a browser would
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NutshellBot/1.0)' },
    signal: AbortSignal.timeout(10000),
  })
 if (res.status === 401 || res.status === 403) {
  throw new Error('This site blocks automated readers, so Nutshell cannot open it.')
}
  const html = await res.text()

  // clean it: keep only the article
  const dom = new JSDOM(html, { url })
  const article = new Readability(dom.window.document).parse()
  if (!article || article.textContent.trim().length < 200) {
    throw new Error('Could not find readable text on this page')
  }

  const text = article.textContent.replace(/\s+/g, ' ').trim()
  return { title: article.title, words: text.split(' ').length, text: text.slice(0, 30000) }
}
