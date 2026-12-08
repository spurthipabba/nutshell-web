import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { TypeAnimation } from 'react-type-animation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')

const MODES = [
  { id: 'summary', label: 'Summary', hint: 'A quick TL;DR with the key points. Fastest.' },
  { id: 'study', label: 'Study notes', hint: 'Detailed notes with examples, tables and exam points. Takes longer.' },
]

const SOURCE = { page: 'Web page', youtube: 'YouTube video', text: 'Pasted text' }

const Key = ({ children }) => (
  <kbd className="rounded-md border border-pink-200 bg-white/90 px-1.5 py-0.5 text-xs font-medium text-slate-700 shadow-xs">
    {children}
  </kbd>
)

/* ---------- animated yellow, pink & blue pastel sky background ---------- */
const WAVE = 'M0 60 C150 20 350 100 600 60 C850 20 1050 100 1200 60 V140 H0 Z'

function PastelWaves() {
  const layers = [
    { color: 'rgba(253, 224, 71, 0.24)', dur: 24, h: 'h-40', dir: 1 },
    { color: 'rgba(244, 114, 182, 0.20)', dur: 18, h: 'h-32', dir: -1 },
    { color: 'rgba(56, 189, 248, 0.24)', dur: 13, h: 'h-24', dir: 1 },
  ]
  return layers.map((l, i) => (
    <div key={i} className={`absolute bottom-0 left-0 w-full overflow-hidden ${l.h}`}>
      <motion.div
        className="flex h-full w-[200%]"
        animate={{ x: l.dir === 1 ? ['0%', '-50%'] : ['-50%', '0%'] }}
        transition={{ duration: l.dur, repeat: Infinity, ease: 'linear' }}
      >
        {[0, 1].map((k) => (
          <svg key={k} viewBox="0 0 1200 140" preserveAspectRatio="none" className="h-full w-1/2">
            <path d={WAVE} fill={l.color} />
          </svg>
        ))}
      </motion.div>
    </div>
  ))
}

const BUBBLE_COLORS = [
  'border-amber-300/70 bg-yellow-200/40',
  'border-pink-300/70 bg-pink-200/40',
  'border-sky-300/70 bg-sky-200/40',
]

const BUBBLES = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 19 + 7) % 96,
  size: 8 + ((i * 7) % 18),
  dur: 10 + ((i * 3) % 9),
  delay: (i * 0.85) % 10,
  sway: 12 + ((i * 5) % 24),
  cls: BUBBLE_COLORS[i % 3],
}))

const MESH_ORBS = [
  {
    cls: 'bg-yellow-300/45 w-[42vw] h-[42vw] max-w-[520px] max-h-[520px] -top-24 -left-20',
    x: [0, 60, -20, 0],
    y: [0, 45, 80, 0],
    scale: [1, 1.12, 0.96, 1],
    dur: 18,
  },
  {
    cls: 'bg-pink-300/40 w-[45vw] h-[45vw] max-w-[560px] max-h-[560px] top-10 -right-24',
    x: [0, -70, 25, 0],
    y: [0, 60, -30, 0],
    scale: [1, 0.94, 1.1, 1],
    dur: 21,
  },
  {
    cls: 'bg-sky-300/45 w-[44vw] h-[44vw] max-w-[540px] max-h-[540px] -bottom-24 left-1/4',
    x: [0, 50, -60, 0],
    y: [0, -50, 20, 0],
    scale: [1, 1.08, 0.95, 1],
    dur: 23,
  },
  {
    cls: 'bg-amber-200/45 w-[30vw] h-[30vw] max-w-[380px] max-h-[380px] top-1/3 left-1/3',
    x: [0, -40, 45, 0],
    y: [0, -35, 40, 0],
    scale: [1, 1.15, 0.92, 1],
    dur: 16,
  },
]

const RAYS = [
  { left: 10, cls: 'from-yellow-200/40', dur: 7 },
  { left: 32, cls: 'from-pink-200/35', dur: 8.5 },
  { left: 54, cls: 'from-sky-200/40', dur: 9.5 },
  { left: 76, cls: 'from-amber-200/35', dur: 8 },
  { left: 90, cls: 'from-pink-200/35', dur: 10 },
]

function PastelSky() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none print:hidden bg-gradient-to-br from-[#fffdf5] via-[#fdf2f8] to-[#eff8ff]">
      {/* drifting mesh gradient orbs */}
      {MESH_ORBS.map((orb, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full blur-3xl ${orb.cls}`}
          animate={{ x: orb.x, y: orb.y, scale: orb.scale }}
          transition={{ duration: orb.dur, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* soft prism rays from above */}
      {RAYS.map((ray, i) => (
        <motion.div
          key={i}
          className={`absolute -top-20 h-[68vh] w-28 origin-top bg-gradient-to-b ${ray.cls} to-transparent blur-2xl`}
          style={{ left: `${ray.left}%` }}
          animate={{ opacity: [0.25, 0.7, 0.25], rotate: [8, 16, 8] }}
          transition={{ duration: ray.dur, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* floating pastel bubbles */}
      {BUBBLES.map((b, i) => (
        <motion.span
          key={i}
          className={`absolute -bottom-8 rounded-full border backdrop-blur-[1px] ${b.cls}`}
          style={{ left: `${b.left}%`, width: b.size, height: b.size }}
          animate={{ y: ['0vh', '-112vh'], x: [0, b.sway, -b.sway, 0], opacity: [0, 0.85, 0.85, 0] }}
          transition={{ duration: b.dur, delay: b.delay, repeat: Infinity, ease: 'linear' }}
        />
      ))}

      <PastelWaves />
    </div>
  )
}

// a soft tri-color glow that follows the mouse
function CursorGlow() {
  const x = useMotionValue(-320)
  const y = useMotionValue(-320)
  const sx = useSpring(x, { stiffness: 120, damping: 20 })
  const sy = useSpring(y, { stiffness: 120, damping: 20 })

  useEffect(() => {
    const move = (e) => {
      x.set(e.clientX - 160)
      y.set(e.clientY - 160)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [x, y])

  return (
    <motion.div
      className="fixed top-0 left-0 z-0 w-[320px] h-[320px] rounded-full bg-gradient-to-tr from-yellow-300/30 via-pink-300/30 to-sky-300/30 blur-3xl pointer-events-none print:hidden"
      style={{ x: sx, y: sy }}
    />
  )
}

/* ---------- intro: a prism drop falls, splashes in yellow/pink/blue, and NUTSHELL rises ---------- */
const DROP_GRADIENTS = [
  'from-yellow-300 to-amber-400',
  'from-pink-300 to-rose-400',
  'from-sky-300 to-blue-400',
]

const DROPS = Array.from({ length: 18 }, (_, i) => {
  const a = Math.PI + (i / 17) * Math.PI
  const d = 115 + (i % 4) * 45
  return {
    x: Math.cos(a) * d,
    up: Math.sin(a) * d,
    down: 42 + (i % 3) * 24,
    size: 7 + (i % 3) * 5,
    grad: DROP_GRADIENTS[i % 3],
  }
})

const RIPPLE_COLORS = ['border-amber-400/75', 'border-pink-400/75', 'border-sky-400/75']

function Splash() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {/* the falling prism drop */}
      <motion.div
        className="absolute w-4 h-6 bg-gradient-to-b from-amber-300 via-pink-400 to-sky-400 shadow-[0_0_24px_6px_rgba(244,114,182,0.45)]"
        style={{ borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%' }}
        initial={{ y: -260, opacity: 0 }}
        animate={{ y: 0, opacity: [0, 1, 1, 0] }}
        transition={{ y: { duration: 0.6, ease: 'easeIn' }, opacity: { duration: 0.7, times: [0, 0.1, 0.85, 1] } }}
      />

      {/* tri-color ripples */}
      {RIPPLE_COLORS.map((borderCls, i) => (
        <motion.div
          key={i}
          className={`absolute w-24 h-24 rounded-full border-2 ${borderCls}`}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 5], opacity: [0.9, 0] }}
          transition={{ duration: 1.4, delay: 0.6 + i * 0.22, ease: 'easeOut' }}
        />
      ))}

      {/* pastel halo flash */}
      <motion.div
        className="absolute w-40 h-40 rounded-full bg-gradient-to-r from-yellow-300/60 via-pink-300/60 to-sky-300/60 blur-2xl"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 5, opacity: [0, 0.85, 0] }}
        transition={{ duration: 1, delay: 0.6, ease: 'easeOut' }}
      />

      {/* yellow, pink & blue splash droplets */}
      {DROPS.map((p, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full bg-gradient-to-br ${p.grad}`}
          style={{ width: p.size, height: p.size }}
          initial={{ x: 0, y: 0, opacity: 0 }}
          animate={{ x: p.x, y: [0, p.up, p.down], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.3, delay: 0.62, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

const LETTER_PALETTE = [
  { color: '#eab308', shadow: '0 8px 28px rgba(234, 179, 8, 0.32)' },
  { color: '#f59e0b', shadow: '0 8px 28px rgba(245, 158, 11, 0.30)' },
  { color: '#fb7185', shadow: '0 8px 28px rgba(251, 113, 133, 0.30)' },
  { color: '#ec4899', shadow: '0 8px 28px rgba(236, 72, 153, 0.32)' },
  { color: '#f472b6', shadow: '0 8px 28px rgba(244, 114, 182, 0.30)' },
  { color: '#38bdf8', shadow: '0 8px 28px rgba(56, 189, 248, 0.32)' },
  { color: '#0ea5e9', shadow: '0 8px 28px rgba(14, 165, 233, 0.32)' },
  { color: '#2563eb', shadow: '0 8px 28px rgba(37, 99, 235, 0.30)' },
]

function BigName({ small }) {
  return (
    <div className="relative isolate flex">
      <motion.div
        className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-yellow-300/40 via-pink-300/40 to-sky-300/40 blur-3xl"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1.3 }}
        transition={{ duration: 1.2, delay: 0.8 }}
      />
      {'NUTSHELL'.split('').map((ch, i) => {
        const tone = LETTER_PALETTE[i]
        return (
          <motion.span
            key={i}
            className={`inline-block font-extrabold tracking-wide transition-all duration-700 [font-family:var(--font-display)] ${
              small ? 'text-3xl sm:text-4xl md:text-5xl' : 'text-5xl sm:text-7xl md:text-8xl'
            }`}
            style={{ color: tone.color, textShadow: tone.shadow }}
            initial={{ opacity: 0, y: 60, scale: 0.4, rotate: -12 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            whileHover={{ y: -4, scale: 1.06 }}
            transition={{ type: 'spring', stiffness: 160, damping: 12, delay: 0.85 + i * 0.07 }}
          >
            {ch}
          </motion.span>
        )
      })}
    </div>
  )
}

/* ---------- mode switch ---------- */
function ModePills({ mode, setMode }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="inline-flex rounded-full border border-white/80 bg-white/65 p-1 shadow-[0_4px_20px_rgba(244,114,182,0.10)] backdrop-blur-xl">
        {MODES.map((m) => (
          <button key={m.id} onClick={() => setMode(m.id)} className="relative rounded-full px-5 py-1.5 text-sm cursor-pointer">
            {mode === m.id && (
              <motion.span
                layoutId="modepill"
                className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-300 via-pink-300 to-sky-300 animate-gradient-pan shadow-xs"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className={`relative transition-colors ${mode === m.id ? 'font-semibold text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}>
              {m.label}
            </span>
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-500 text-center">{MODES.find((m) => m.id === mode).hint}</p>
    </div>
  )
}

/* ---------- loading ---------- */
const STEP_COLORS = [
  { check: 'text-amber-500', dot: 'bg-amber-400' },
  { check: 'text-pink-500', dot: 'bg-pink-400' },
  { check: 'text-sky-500', dot: 'bg-sky-400' },
]

function Loading({ steps, elapsed, isVideo, onCancel }) {
  const step = Math.min(Math.floor(elapsed / 4), steps.length - 1)
  return (
    <div className="relative overflow-hidden w-full max-w-xl rounded-2xl border border-white/85 bg-white/75 backdrop-blur-2xl shadow-[0_14px_45px_rgba(56,189,248,0.14)] p-6 space-y-3">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-300 via-pink-400 to-sky-400 animate-gradient-pan" />
      {steps.map((label, i) => {
        const tone = STEP_COLORS[i % STEP_COLORS.length]
        return (
          <motion.div
            key={label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: i <= step ? 1 : 0.35, x: 0 }}
            transition={{ delay: i * 0.15 }}
            className="flex items-center gap-3 text-slate-800 font-medium"
          >
            <span className="w-5 text-center">
              {i < step ? (
                <span className={`font-bold ${tone.check}`}>✓</span>
              ) : i === step ? (
                <motion.span
                  className={`inline-block w-3 h-3 rounded-full ${tone.dot}`}
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.55, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              ) : (
                <span className="inline-block w-2 h-2 rounded-full bg-slate-300" />
              )}
            </span>
            {label}
          </motion.div>
        )
      })}
      <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
        <span>
          {elapsed}s · {isVideo ? 'Videos can take a few minutes.' : 'Study notes can take a minute.'}
        </span>
        <button onClick={onCancel} className="font-medium text-pink-600 hover:text-pink-700 cursor-pointer">
          Cancel
        </button>
      </div>
    </div>
  )
}

/* ---------- markdown styling for the notes ---------- */
const el = (Tag, cls) => ({ node: _node, ...props }) => <Tag className={cls} {...props} />

const mdComponents = {
  h1: el('h1', 'text-2xl md:text-3xl font-bold text-slate-900 mt-2 mb-4 [font-family:var(--font-display)]'),
  h2: el('h2', 'text-xl font-bold text-pink-600 mt-8 mb-3 pb-2 border-b border-pink-200/80 [font-family:var(--font-display)]'),
  h3: el('h3', 'text-lg font-semibold text-sky-700 mt-6 mb-2 [font-family:var(--font-display)]'),
  h4: el('h4', 'font-semibold text-slate-800 mt-4 mb-1'),
  p: el('p', 'text-slate-700 leading-relaxed my-3'),
  ul: el('ul', 'list-disc pl-6 my-3 space-y-1 text-slate-700 marker:text-pink-500'),
  ol: el('ol', 'list-decimal pl-6 my-3 space-y-1 text-slate-700 marker:text-sky-600'),
  li: el('li', 'leading-relaxed'),
  strong: el('strong', 'font-semibold text-slate-900'),
  em: el('em', 'italic text-slate-700'),
  hr: el('hr', 'border-pink-200/70 my-6'),
  blockquote: el('blockquote', 'border-l-4 border-amber-400 bg-amber-50/80 rounded-r-xl pl-4 pr-3 py-2 my-4 text-slate-700'),
  a: ({ node: _node, ...props }) => (
    <a className="text-sky-600 hover:text-pink-600 underline decoration-sky-300 underline-offset-2 transition-colors" target="_blank" rel="noreferrer" {...props} />
  ),
  table: ({ node: _node, ...props }) => (
    <div className="overflow-x-auto my-4 rounded-xl border border-pink-200/70 bg-white/70">
      <table className="w-full text-sm text-left" {...props} />
    </div>
  ),
  thead: el('thead', 'bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50'),
  th: el('th', 'px-4 py-2.5 font-semibold text-slate-800 border-b border-pink-200/70'),
  td: el('td', 'px-4 py-2 text-slate-700 border-b border-slate-200/60 align-top'),
  pre: el('pre', 'my-4 overflow-x-auto rounded-xl bg-slate-900 border border-slate-800/40 p-4 text-sm leading-relaxed text-sky-100'),
  code: ({ node: _node, className, children, ...props }) => {
    const block = /language-/.test(className || '') || String(children).includes('\n')
    return block ? (
      <code className="font-mono text-sky-100" {...props}>
        {children}
      </code>
    ) : (
      <code className="rounded-md bg-pink-100/80 px-1.5 py-0.5 text-[0.85em] font-mono text-pink-800" {...props}>
        {children}
      </code>
    )
  },
}

/* ---------- result ---------- */
const slug = (s) =>
  (s || 'nutshell').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'nutshell'

const summaryMd = (r) =>
  `# ${r.title}\n\n**TL;DR:** ${r.tldr}\n\n${r.summary}\n\n## Key points\n${(r.keyPoints || []).map((p) => '- ' + p).join('\n')}\n`

const KEYPOINT_DOTS = ['text-amber-500', 'text-pink-500', 'text-sky-500']

function Result({ result, tab, setTab }) {
  const [copied, setCopied] = useState(false)
  const hasNotes = Boolean(result.notes)
  const hasSummary = Boolean(result.tldr || result.summary || result.keyPoints?.length)
  const showing = tab === 'notes' && hasNotes ? 'notes' : 'summary'
  const minutes = Math.max(1, Math.round((result.words || 0) / 200))

  const copy = () => {
    navigator.clipboard.writeText(showing === 'notes' ? result.notes : summaryMd(result))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  // opens the print dialog: choose "Save as PDF" as the destination
  const downloadPdf = () => {
    const old = document.title
    document.title = slug(result.title)
    const restore = () => {
      document.title = old
      window.removeEventListener('afterprint', restore)
    }
    window.addEventListener('afterprint', restore)
    window.print()
  }

  const tabs = [
    hasNotes && { id: 'notes', label: 'Study notes' },
    hasSummary && { id: 'summary', label: 'Summary' },
  ].filter(Boolean)

  return (
    <motion.div
      id="print-area"
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden w-full max-w-3xl rounded-3xl border border-white/90 bg-white/80 backdrop-blur-2xl shadow-[0_20px_60px_rgba(244,114,182,0.14)] p-6 md:p-8 space-y-6"
    >
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-300 via-pink-400 to-sky-400 animate-gradient-pan print:hidden" />

      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs mb-3">
          <span className="rounded-full border border-sky-200 bg-sky-100/90 text-sky-800 font-medium px-3 py-1">
            {SOURCE[result.source] || 'Result'}
          </span>
          <span className="rounded-full border border-pink-200 bg-pink-100/90 text-pink-800 font-medium px-3 py-1">
            {hasNotes ? 'Study notes' : 'Summary'}
          </span>
          {result.words > 0 && (
            <span className="rounded-full border border-amber-200 bg-amber-50/90 text-amber-800 px-3 py-1">
              {result.words} words · about {minutes} min read
            </span>
          )}
        </div>
        <h3 className="text-xl md:text-2xl font-bold text-slate-900 [font-family:var(--font-display)]">{result.title}</h3>
        {result.videoUrl && (
          <a href={result.videoUrl} target="_blank" rel="noreferrer" className="text-sm text-sky-600 hover:text-pink-600 underline">
            Watch the video
          </a>
        )}
      </div>

      {tabs.length > 1 && (
        <div className="flex gap-1 border-b border-pink-200/70 print:hidden">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className="relative px-4 py-2 text-sm cursor-pointer">
              <span className={showing === t.id ? 'text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-800'}>
                {t.label}
              </span>
              {showing === t.id && (
                <motion.span
                  layoutId="tabline"
                  className="absolute inset-x-0 -bottom-px h-0.5 bg-gradient-to-r from-amber-400 via-pink-500 to-sky-500"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {showing === 'notes' ? (
        <motion.div key="notes" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
            {result.notes}
          </ReactMarkdown>
        </motion.div>
      ) : (
        <motion.div key="summary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="rounded-2xl border border-amber-300/70 bg-gradient-to-r from-amber-50/95 via-pink-50/80 to-sky-50/85 p-4">
            <p className="text-xs font-bold tracking-widest text-pink-600 mb-1">TL;DR</p>
            <p className="text-slate-800 font-medium leading-relaxed">{result.tldr}</p>
          </div>

          <div className="space-y-3 text-slate-700 leading-relaxed">
            {String(result.summary)
              .split(/\n+/)
              .filter(Boolean)
              .map((p, i) => (
                <p key={i}>{p}</p>
              ))}
          </div>

          <div>
            <p className="text-xs font-bold tracking-widest text-sky-600 mb-3">KEY POINTS</p>
            <ul className="space-y-2.5">
              {(result.keyPoints || []).map((p, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 + i * 0.16, type: 'spring', stiffness: 120, damping: 14 }}
                  className="flex gap-3 text-slate-700"
                >
                  <span className={KEYPOINT_DOTS[i % KEYPOINT_DOTS.length]}>●</span>
                  <span>{p}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        </motion.div>
      )}

      <div className="flex flex-wrap gap-3 border-t border-pink-200/60 pt-4 text-sm print:hidden">
        <button
          onClick={copy}
          className="rounded-full border border-pink-200 bg-pink-50/80 px-4 py-1.5 font-medium text-pink-700 hover:bg-pink-100 transition-colors cursor-pointer"
        >
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
        <button
          onClick={downloadPdf}
          className="rounded-full border border-sky-200 bg-sky-50/80 px-4 py-1.5 font-medium text-sky-700 hover:bg-sky-100 transition-colors cursor-pointer"
        >
          Download PDF
        </button>
      </div>
    </motion.div>
  )
}

/* ---------- page ---------- */
function stepsFor(type, mode, isVideo) {
  const last = mode === 'study' ? 'Writing study notes' : 'Summarizing'
  if (type === 'text') return ['Reading your text', 'Finding the main ideas', last]
  if (isVideo) return ['Opening the video', 'Watching and listening', last]
  return ['Fetching the page', 'Cleaning the clutter', last]
}

const FEATURE_CHIPS = [
  { label: 'Web pages', dot: 'bg-amber-400', border: 'border-amber-200/90' },
  { label: 'YouTube videos', dot: 'bg-pink-400', border: 'border-pink-200/90' },
  { label: 'Study notes', dot: 'bg-sky-400', border: 'border-sky-200/90' },
]

export default function App() {
  const [introKey, setIntroKey] = useState(0)
  const [introDone, setIntroDone] = useState(false)
  const [mode, setMode] = useState('summary')
  const [inputType, setInputType] = useState('link') // link | text
  const [url, setUrl] = useState('')
  const [text, setText] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [steps, setSteps] = useState([])
  const [elapsed, setElapsed] = useState(0)
  const [result, setResult] = useState(null)
  const [tab, setTab] = useState('notes')
  const [error, setError] = useState('')
  // results already made for the current link or text: { key, results: { summary, study } }
  const [store, setStore] = useState({ key: '', results: {} })
  const abortRef = useRef(null)

  const compact = status !== 'idle'
  const isVideo = /(youtube\.com|youtu\.be)/i.test(url)

  const linkOf = (u) => {
    const l = u.trim()
    return l && !/^https?:\/\//i.test(l) ? 'https://' + l : l
  }
  const keyNow = inputType === 'link' ? `link|${linkOf(url)}` : `text|${text.trim()}`

  // show the tagline once the intro has played
  useEffect(() => {
    const t = setTimeout(() => setIntroDone(true), 2400)
    return () => clearTimeout(t)
  }, [introKey])

  const switchInput = (t) => {
    setInputType(t)
    setStatus('idle')
    setError('')
    setResult(null)
  }

  const cancel = () => abortRef.current?.abort()

  const show = (data) => {
    setResult(data)
    setTab(data.notes ? 'notes' : 'summary')
    setError('')
    setStatus('done')
  }

  // make (or show) the result for mode m
  const go = async (m = mode) => {
    if (status === 'loading') return

    let body
    if (inputType === 'link') {
      const link = linkOf(url)
      if (!link) return
      body = { url: link, mode: m }
    } else {
      const t = text.trim()
      if (t.length < 200) {
        setError('Paste at least a few paragraphs (about 200 characters).')
        setStatus('error')
        return
      }
      body = { text: t, mode: m }
    }

    const key = keyNow

    // already made for this link and mode: show it instantly
    const saved = store.key === key ? store.results[m] : null
    if (saved) {
      show(saved)
      return
    }

    setStore((s) => ({ key, results: s.key === key ? s.results : {} }))
    setSteps(stepsFor(inputType, m, isVideo))
    setStatus('loading')
    setElapsed(0)
    setError('')
    setResult(null)

    const started = Date.now()
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000)
    const ctrl = new AbortController()
    abortRef.current = ctrl

    try {
      const res = await fetch(`${API}/api/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      setStore((s) => ({ key, results: { ...(s.key === key ? s.results : {}), [m]: data } }))
      show(data)
    } catch (e) {
      if (e.name === 'AbortError') {
        setStatus('idle')
        return
      }
      setError(e instanceof TypeError ? "Can't reach the server. Is it running on port 5000?" : e.message)
      setStatus('error')
    } finally {
      clearInterval(timer)
    }
  }

  // clicking a mode: switch to it, and if a result for this same link exists, show or make that mode's result
  const pickMode = (m) => {
    if (status === 'loading') return
    setMode(m)
    if ((status === 'done' || status === 'error') && store.key === keyNow) go(m)
  }

  const startOver = () => {
    setStatus('idle')
    setResult(null)
    setError('')
    setUrl('')
    setText('')
    setInputType('link')
    setStore({ key: '', results: {} })
    setIntroDone(false)
    setIntroKey((k) => k + 1)
  }

  const input =
    'w-full rounded-2xl border border-white/90 bg-white/75 backdrop-blur-xl px-4 py-3 text-slate-900 shadow-[0_8px_30px_rgba(244,114,182,0.08)] outline-none transition placeholder:text-slate-400 focus:border-pink-400 focus:shadow-[0_0_0_4px_rgba(244,114,182,0.20)]'
  const button =
    'rounded-2xl bg-gradient-to-r from-amber-300 via-pink-400 to-sky-400 animate-gradient-pan px-7 py-3 font-bold text-slate-950 shadow-[0_8px_24px_rgba(244,114,182,0.26)] hover:brightness-105 disabled:opacity-50 cursor-pointer'

  return (
    <div className="relative isolate min-h-screen bg-[#fffcf5] text-slate-900 print:min-h-0 print:bg-white">
      <PastelSky />
      <CursorGlow />

      <main className="relative z-10 flex flex-col items-center gap-6 px-4 py-10 md:py-14 print:p-0">
        <div className="contents print:hidden">
          {/* a prism drop falls, splashes in yellow/pink/blue, and the big name rises */}
          <div
            key={introKey}
            className={`relative w-full flex items-center justify-center transition-all duration-700 ${
              compact ? 'h-20 md:h-24' : 'h-48 md:h-64'
            }`}
          >
            <Splash />
            <BigName small={compact} />
          </div>

          {introDone && !compact && (
            <div className="flex flex-col items-center gap-3">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                <TypeAnimation
                  sequence={[
                    600,
                    'Any page. In a nutshell.',
                    2000,
                    'Paste a link or a YouTube video.',
                    2000,
                    'Skip the clutter.',
                    2000,
                    'Notes you can study from.',
                    2000,
                  ]}
                  speed={50}
                  repeat={Infinity}
                  className="text-slate-800 text-xl md:text-3xl font-semibold text-center [font-family:var(--font-display)]"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="flex flex-wrap justify-center gap-2 text-xs text-slate-700 font-medium"
              >
                {FEATURE_CHIPS.map((c) => (
                  <span
                    key={c.label}
                    className={`inline-flex items-center gap-1.5 rounded-full border ${c.border} bg-white/70 backdrop-blur-md px-3.5 py-1 shadow-xs`}
                  >
                    <span className={`w-2 h-2 rounded-full ${c.dot}`} />
                    {c.label}
                  </span>
                ))}
              </motion.div>
            </div>
          )}

          <ModePills mode={mode} setMode={pickMode} />

          {/* input: link or pasted text */}
          <div className="w-full max-w-xl flex flex-col gap-2.5">
            {inputType === 'link' ? (
              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && go()}
                    placeholder="Paste a link or a YouTube video..."
                    className={`flex-1 ${input}`}
                  />
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => go()}
                    disabled={status === 'loading'}
                    className={button}
                  >
                    Go
                  </motion.button>
                </div>
                {isVideo && (
                  <p className="text-xs font-medium text-sky-700">
                    YouTube video detected. Public videos only (not unlisted or private). Shorter videos are much faster.
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <div className="rounded-2xl border border-pink-200/80 bg-gradient-to-br from-amber-50/85 via-pink-50/85 to-sky-50/85 backdrop-blur-md p-4 text-sm text-slate-700 shadow-xs">
                  <p className="font-semibold text-pink-700 mb-1.5">How to copy a page</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Open the page in your browser</li>
                    <li>
                      Press <Key>Ctrl</Key> + <Key>A</Key> to select everything
                    </li>
                    <li>
                      Press <Key>Ctrl</Key> + <Key>C</Key> to copy it
                    </li>
                    <li>
                      Click the box below and press <Key>Ctrl</Key> + <Key>V</Key>
                    </li>
                  </ol>
                  <p className="text-slate-500 mt-2 text-xs">On a Mac, use Cmd instead of Ctrl.</p>
                </div>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={7}
                  placeholder="Paste the article text here..."
                  className={`${input} resize-y`}
                />
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => go()}
                  disabled={status === 'loading'}
                  className={button}
                >
                  Go
                </motion.button>
              </div>
            )}

            <button
              onClick={() => switchInput(inputType === 'link' ? 'text' : 'link')}
              className="self-center text-sm font-medium text-slate-500 hover:text-pink-600 transition-colors cursor-pointer"
            >
              {inputType === 'link' ? 'Site blocked? Paste the text instead' : 'Use a link instead'}
            </button>
          </div>

          {status === 'loading' && (
            <Loading
              steps={steps}
              elapsed={elapsed}
              isVideo={inputType === 'link' && isVideo}
              onCancel={cancel}
            />
          )}

          {status === 'error' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-xl rounded-2xl border border-rose-300 bg-rose-50/90 backdrop-blur-md p-4 text-rose-900 space-y-2 shadow-sm"
            >
              <p className="font-medium">{error}</p>
              {inputType === 'link' && isVideo && (
                <p className="text-sm text-rose-800/80">
                  Tip: try Summary mode or a shorter video. Only public YouTube videos work.
                </p>
              )}
              {inputType === 'link' && !isVideo && (
                <>
                  <p className="text-sm text-rose-800/80">
                    Tip: open the page yourself, press <Key>Ctrl</Key> + <Key>A</Key>, then <Key>Ctrl</Key> + <Key>C</Key>, and paste the text here.
                  </p>
                  <button
                    onClick={() => switchInput('text')}
                    className="text-sm font-medium text-pink-700 hover:text-pink-800 underline cursor-pointer"
                  >
                    Paste the article text instead
                  </button>
                </>
              )}
            </motion.div>
          )}
        </div>

        {status === 'done' && result && <Result result={result} tab={tab} setTab={setTab} />}

        {status !== 'idle' && (
          <button
            onClick={startOver}
            className="text-sm font-medium text-slate-500 hover:text-sky-600 transition-colors print:hidden cursor-pointer"
          >
            Start over
          </button>
        )}
      </main>
    </div>
  )
}