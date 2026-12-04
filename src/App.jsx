import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { motion, useAnimate, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ADDR, BLESSING, CAL, EMBED, GALLERY, MAPS, PHONES, SHLOK, SITE, WEDDING_AT, content } from './content.js'

const EASE = [0.22, 1, 0.36, 1]
let lenis = null

// Apple devices add an .ics straight to Calendar; everyone else gets Google Calendar, which Android opens in its app.
const APPLE = /iPhone|iPad|Macintosh/.test(navigator.userAgent)
function calLink(key, name) {
  if (APPLE) return { href: `/cal/${key}.ics` }
  const c = CAL[key]
  const q = new URLSearchParams({ action: 'TEMPLATE', text: `${name}, Harikrishna & Bindiya`, dates: c.dates, location: ADDR[c.place], details: SITE })
  return { href: 'https://calendar.google.com/calendar/render?' + q, target: '_blank', rel: 'noreferrer' }
}

// Every photo exists as WebP at its full width and at 640px; the browser takes the smallest that is sharp enough.
const pic = (src, sizes, w = 1050) => ({ src, srcSet: `${src.replace('.webp', '-640.webp')} 640w, ${src} ${w}w`, sizes })

function saveLang(l) { try { localStorage.setItem('lang', l) } catch { /* not remembered in private mode */ } }

// A line that rises out of a mask when it scrolls into view.
function Line({ children, className, delay = 0 }) {
  const reduce = useReducedMotion()
  return (
    // The observer sits on the mask: the hidden inner line is clipped, so it would never intersect.
    <motion.span className={'mask ' + (className || '')} initial={reduce ? false : 'hidden'} whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}>
      <motion.span
        className="mask__in"
        variants={{ hidden: { y: '110%' }, shown: { y: '0%' } }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </motion.span>
  )
}

function Fade({ children, className, delay = 0, y = 24 }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  )
}

// A photo whose frame unveils from the bottom, and drifts slower than the page.
function Photo({ src, alt, className, w, h, drift = 40 }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-drift, drift])
  return (
    <motion.figure
      ref={ref}
      className={'photo ' + (className || '')}
      initial={reduce ? false : { clipPath: 'inset(100% 0% 0% 0%)' }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      viewport={{ once: true, margin: '0px 0px -5% 0px' }}
      transition={{ duration: 1.4, ease: EASE }}
    >
      <motion.img style={{ y, scale: reduce ? 1 : 1.15 }} {...pic(src, '(min-width: 48rem) 30vw, 50vw', w)} alt={alt} width={w} height={h} loading="lazy" decoding="async" />
    </motion.figure>
  )
}

function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const ms = new Date(target).getTime() - now
  if (ms <= 0) return null
  const sec = Math.floor(ms / 1000)
  return [Math.floor(sec / 86400), Math.floor((sec % 86400) / 3600), Math.floor((sec % 3600) / 60), sec % 60]
}

// The cover is a real envelope on velvet, and the card inside it is the hero itself, shrunk into the envelope.
// Choosing a language cracks the seal, the flap lifts slowly in 3D, the card slides out, the envelope falls away
// and the card zooms up until it is the first screen of the site.
const RISE = 0.38 // share of the card that slides out before the envelope falls away
function envLayout(vw, vh) {
  const r = vh / vw, below = vw >= 768 ? 140 : 150
  const room = vh - below - 16
  let H = room / (1 / 0.88 + RISE), W = H / r
  const cap = Math.min((vw - 48) * 0.9, 520)
  if (W > cap) { W = cap; H = W * r }
  // The envelope stays a sensible shape on tall phones; the part of the card it can't hold stays hidden inside.
  const EW = W / 0.9, EH = Math.min(H / 0.88, EW * 1.1)
  const bottom = vh - below - (room - EH - RISE * H) / 2
  const env = { left: (vw - EW) / 2, top: bottom - EH, width: EW, height: EH, '--tip': Math.min(0.58 * EH, 0.62 * EW) + 'px' }
  const hidden = Math.max(0, H - 0.88 * EH) * vw / W // card hidden below the pocket, in hero-stage pixels
  return { env, card: { x: env.left + 0.05 * EW, y: env.top + 0.06 * EH, s: W / vw, h: H, hidden }, blessTop: Math.max(20, env.top - 64), chooseTop: bottom + 24 }
}

function Gate({ card, onPick, onOpen }) {
  const reduce = useReducedMotion()
  const [scope, animate] = useAnimate()
  const busy = useRef(false)
  const [L, setL] = useState(() => envLayout(innerWidth, innerHeight))

  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    const fit = () => {
      if (busy.current) return
      const l = envLayout(innerWidth, innerHeight)
      setL(l)
      if (!reduce) { card.x.set(l.card.x); card.y.set(l.card.y); card.scale.set(l.card.s); card.zIndex.set(95); card.cut.set(l.card.hidden) }
    }
    fit()
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [card.x, card.y, card.scale, card.zIndex, card.cut, reduce])

  const choose = async (l) => {
    if (busy.current) return
    busy.current = true
    onPick(l)
    if (reduce) return onOpen()
    const out = [0.7, 0, 0.2, 1]
    try {
      await animate([
        ['.gate__blessing, .gate__choose', { opacity: 0 }, { duration: 0.5, at: 0 }],
        ['.env__seal', { scale: [1, 1.15, 0.4], opacity: [1, 1, 0], rotate: -14 }, { duration: 0.6, at: 0 }],
        ['.env__shade', { opacity: 0 }, { duration: 0.4, at: 0.45 }],
        ['.env__flap--front', { rotateX: 90 }, { duration: 0.85, ease: 'easeIn', at: 0.5 }],
        ['.env__flap--front', { opacity: 0 }, { duration: 0.01, at: 1.35 }],
        ['.env__flap--back', { opacity: 1 }, { duration: 0.01, at: 1.35 }],
        ['.env__flap--back', { rotateX: 180 }, { duration: 0.85, ease: 'easeOut', at: 1.35 }],
        [card.y, L.card.y - RISE * L.card.h, { duration: 1.3, ease: EASE, at: 2.15 }],
        [card.cut, Math.max(0, L.card.hidden - RISE * L.card.h / L.card.s), { duration: 1.3, ease: EASE, at: 2.15 }],
        [card.cut, 0, { duration: 0.6, ease: [0.5, 0, 0.75, 0], at: 3.45 }],
        ['.env', { y: '70%', opacity: 0 }, { duration: 0.8, ease: [0.5, 0, 0.75, 0], at: 3.25 }],
        [card.x, 0, { duration: 1.4, ease: out, at: 3.55 }],
        [card.y, 0, { duration: 1.4, ease: out, at: 3.55 }],
        [card.scale, 1, { duration: 1.4, ease: out, at: 3.55 }],
      ])
    } finally {
      // Whatever happens mid-sequence, the hero ends whole and full screen.
      card.cut.set(0); card.x.set(0); card.y.set(0); card.scale.set(1)
      card.zIndex.set('auto')
      onOpen()
    }
  }

  const show = (delay) => reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1.1, ease: EASE, delay } }
  return (
    <div ref={scope} style={{ display: 'contents' }}>
      <div className="gate" aria-hidden="true">
        <div className="env" style={L.env}>
          <div className="env__back" />
          <div className="env__flap env__flap--back"><span className="env__flap-out" /><span className="env__flap-in" /></div>
        </div>
      </div>
      <div className="gate gate--top" role="dialog" aria-modal="true" aria-labelledby="gate-title">
        <motion.p className="gate__blessing" style={{ top: L.blessTop }} {...show(0.1)}>{BLESSING}</motion.p>
        <div className="env" style={L.env} aria-hidden="true">
          <div className="env__pocket"><span className="env__side env__side--l" /><span className="env__side env__side--r" /><span className="env__side env__side--b" /></div>
          <div className="env__shade" />
          <div className="env__flap env__flap--front"><span className="env__flap-out" /><span className="env__flap-in" /></div>
          <motion.div className="env__seal" initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}>
            H<span>&amp;</span>B
          </motion.div>
        </div>
        <motion.div className="gate__choose" style={{ top: L.chooseTop }} {...show(0.8)}>
          <p id="gate-title">Open the invitation <span lang="gu">આમંત્રણ ખોલો</span></p>
          <div className="gate__btns">
            <button type="button" className="btn btn--solid" onClick={() => choose('en')}>English</button>
            <button type="button" className="btn" lang="gu" onClick={() => choose('gu')}>ગુજરાતી</button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

// Arch geometry for the current screen: under the names, centred in the space left above the date.
function measureArch(stage, names) {
  const vw = stage.clientWidth, vh = stage.clientHeight
  const below = names.offsetTop + names.offsetHeight + 28
  const avail = vh - below - 100 // room kept for the date line under the arch
  const w = Math.max(160, Math.min(vw * 0.8, 400, avail * 0.75))
  const h = w * 4 / 3
  const top = below + Math.max(0, (avail - h) / 2)
  // The photo is 3:4. Full screen: it covers the stage, kept 28% from the top. Arch: the whole photo, scaled to the arch.
  const iw = Math.max(vw, vh * 3 / 4), ih = iw * 4 / 3
  const ix = (vw - iw) / 2, iy = (vh - ih) * 0.28
  return { vw, vh, w, h, top, side: (vw - w) / 2, bottom: vh - top - h, r: w / 2, iw, ih, ix, iy, dy: top + h / 2 - (iy + ih / 2), s: w / iw }
}

// The photo starts as an arch and opens to fill the screen as you scroll, then the next section follows.
function Hero({ t, card }) {
  const cutClip = useTransform(card.cut, (v) => v > 0 ? `inset(0 0 ${v}px 0)` : 'none')
  const ref = useRef(null), stage = useRef(null), names = useRef(null)
  const reduce = useReducedMotion()
  const geo = useMotionValue(null)
  const [g, setG] = useState(null)

  useLayoutEffect(() => {
    const measure = () => { const m = measureArch(stage.current, names.current); geo.set(m); setG(m) }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage.current); ro.observe(names.current)
    return () => ro.disconnect()
  }, [geo])

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useTransform(scrollYProgress, [0, 0.7], reduce ? [0, 0] : [0, 1])
  // An ivory matte with an arch-shaped hole, drawn over the photo. Clipping the photo itself made phones
  // repaint the whole picture every scroll frame; this way only a flat shape redraws and the photo just moves.
  const matte = useTransform(() => {
    const m = geo.get(), k = 1 - p.get()
    if (!m) return 'M0 0H9999V9999H0Z'
    const l = m.side * k, rt = m.vw - l, t = m.top * k, b = m.vh - m.bottom * k, rr = m.r * k
    return `M0 0H${m.vw}V${m.vh}H0Z M${l} ${b}V${t + rr}A${rr} ${rr} 0 0 1 ${l + rr} ${t}H${rt - rr}A${rr} ${rr} 0 0 1 ${rt} ${t + rr}V${b}Z`
  })
  const imgY = useTransform(() => (geo.get()?.dy ?? 0) * (1 - p.get()))
  const imgScale = useTransform(() => { const s = geo.get()?.s ?? 1; return s + (1 - s) * p.get() })
  const fadeOut = useTransform(p, [0, 0.4], [1, 0])
  const ringOut = useTransform(p, [0, 0.03], [1, 0]) // the gold frame leaves as soon as the arch starts to open
  const lift = useTransform(p, [0, 0.4], [0, -90])
  const fadeIn = useTransform(p, [0.75, 1], [0, 1])

  const rise = (d) => reduce ? {} : {
    initial: { y: '110%' }, animate: { y: '0%' },
    transition: { duration: 1.3, ease: EASE, delay: 0.6 + d },
  }
  const enter = (delay) => reduce ? {} : {
    initial: { opacity: 0, y: 50 }, animate: { opacity: 1, y: 0 },
    transition: { duration: 1.4, ease: EASE, delay },
  }
  return (
    <section className="hero" id="top" ref={ref}>
      <motion.div className="hero__stage" ref={stage} style={{ x: card.x, y: card.y, scale: card.scale, zIndex: card.zIndex, clipPath: cutClip, transformOrigin: '0 0' }}>
        <motion.div className="hero__media" {...enter(0.35)}>
          <figure className="hero__frame">
            <motion.img style={{ y: imgY, scale: imgScale, ...(g && { left: g.ix, top: g.iy, width: g.iw, height: g.ih }) }} {...pic('/photos/web/img_0157.webp', '100vw')} width="1050" height="1400" alt={t.hero.photoAlt} fetchPriority="high" />
            <motion.div className="hero__shade" style={{ opacity: fadeIn }} aria-hidden="true" />
          </figure>
          <svg className="hero__matte" aria-hidden="true" focusable="false"><motion.path d={matte} fillRule="evenodd" /></svg>
          {g && <motion.div className="hero__ring" aria-hidden="true" style={{
            opacity: ringOut, top: g.top - 8, left: g.side - 8, width: g.w + 16, height: g.h + 8, borderRadius: `${g.r + 8}px ${g.r + 8}px 0 0`,
          }} />}
        </motion.div>

        <motion.h1 className="hero__names" ref={names} style={{ opacity: fadeOut, y: lift }}>
          <span className="mask"><motion.span className="mask__in" {...rise(0)}>{t.hero.groom}</motion.span></span>
          <span className="mask hero__amp"><motion.span className="mask__in" {...rise(0.12)}>&amp;</motion.span></span>
          <span className="mask"><motion.span className="mask__in" {...rise(0.24)}>{t.hero.bride}</motion.span></span>
        </motion.h1>

        {g && (
          <motion.div className="hero__meta-wrap" style={{ top: g.top + g.h + 18, opacity: fadeOut }}>
            <motion.div className="hero__meta" {...enter(1.1)}>
              <span>{t.hero.day}</span>
              <time dateTime="2027-01-18">{t.hero.date}</time>
              <span>{t.hero.place}</span>
            </motion.div>
          </motion.div>
        )}

        <motion.div className="hero__caption" style={{ opacity: fadeIn }} aria-hidden="true">
          <time>{t.hero.date}</time>
          <span>{t.hero.day}, {t.hero.place}</span>
        </motion.div>
      </motion.div>
    </section>
  )
}

// Kankotri ornaments, drawn in the card's gold and kumkum. Static SVG: they cost nothing to scroll past.
// A toran: mango leaves and marigolds hanging from a rope, as over a doorway on a wedding day.
function Toran() {
  const id = useId()
  return (
    <svg className="toran" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
          <path className="toran__rope" d="M0 6 Q16 16 32 6 Q48 16 64 6" />
          <path className="toran__leaf" d="M16 13 C24 24 23 40 16 52 C9 40 8 24 16 13Z" />
          <path className="toran__rib" d="M16 17 V48" />
          <path className="toran__leaf toran__leaf--alt" d="M48 13 C55 22 54 34 48 44 C42 34 41 22 48 13Z" />
          <circle className="toran__tip" cx="16" cy="56" r="1.8" />
          <circle className="toran__tip" cx="48" cy="48" r="1.6" />
          <circle className="toran__flower" cx="0" cy="6" r="5" /><circle className="toran__flower" cx="32" cy="6" r="5" /><circle className="toran__flower" cx="64" cy="6" r="5" />
          <circle className="toran__eye" cx="0" cy="6" r="1.6" /><circle className="toran__eye" cx="32" cy="6" r="1.6" /><circle className="toran__eye" cx="64" cy="6" r="1.6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

// A mandala built from rings of pointed petals.
const petal = (r1, r2, w) => `M0 ${-r1} Q${w} ${-(r1 + r2) / 2} 0 ${-r2} Q${-w} ${-(r1 + r2) / 2} 0 ${-r1}Z`
const ring = (n, d, turn = 0) => Array.from({ length: n }, (_, i) => <path key={i} d={d} transform={`rotate(${i * 360 / n + turn})`} />)
const dots = (n, r, size) => Array.from({ length: n }, (_, i) => <circle key={i} cx="0" cy={-r} r={size} transform={`rotate(${i * 360 / n})`} />)
function Mandala({ className = '' }) {
  return (
    <svg className={`mandala ${className}`} viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
      <g className="mandala__line">
        <circle r="97" /><circle r="93" />
        {ring(24, petal(68, 91, 7))}
        {ring(16, petal(46, 68, 10), 11.25)}
        <circle r="44" />
        {ring(12, petal(22, 42, 8))}
        <circle r="20" />
      </g>
      <g className="mandala__fill">
        {dots(48, 95, 1.1)}
        {dots(16, 54, 1.6)}
        <circle r="7" />
      </g>
    </svg>
  )
}

// A gold diamond between two gold rules, as under the heading of a printed kankotri.
function Divider({ className = '' }) {
  return (
    <svg className={`divider ${className}`} viewBox="-80 -14 160 24" aria-hidden="true" focusable="false">
      <path className="divider__rule" d="M-70 4H-16M16 4H70" />
      <circle className="divider__dot" cx="-75" cy="4" r="2" /><circle className="divider__dot" cx="75" cy="4" r="2" />
      <path className="divider__dot" d="M-12 4l3-3 3 3-3 3zM12 4l-3-3-3 3 3 3z" />
      <path className="divider__dot" d="M0-1l5 5-5 5-5-5z" />
    </svg>
  )
}

function Events({ t }) {
  return (
    <section className="events" aria-labelledby="events-head">
      <Toran />
      <div className="wrap">
        <h2 id="events-head" className="section-head"><Line>{t.events.head}</Line></h2>
        <ol className="events__stack">
          {t.events.list.map((e, i) => (
            <li key={e.key} className={'event event--' + e.key} style={{ '--i': i }}>
              <article className="event__card">
                <div className="event__photo"><img {...pic(e.photo, '(min-width: 48rem) 40vw, 100vw')} alt="" width="1050" height="1400" loading="lazy" decoding="async" /></div>
                <div className="event__text">
                  <Mandala />
                  <p className="event__num" aria-hidden="true">0{i + 1}</p>
                  <h3>{e.name}</h3>
                  <p className="event__day">{e.day}</p>
                  {e.tithi && <p className="event__tithi">{e.tithi}</p>}
                  <p className="event__time">{e.time}</p>
                  {e.note && <p className="event__note">{e.lavender && <span className="swatch" aria-hidden="true" />}{e.note}</p>}
                  <p className="event__links">
                    <a className="link" {...calLink(e.key, e.name)}>{t.events.calendar}</a>
                    {e.map && <a className="link" href={MAPS[e.map]} target="_blank" rel="noreferrer">{t.events.directions}</a>}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Gallery({ t }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const up = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [60, -60])
  const down = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-30, 90])
  const cols = [[GALLERY[0], GALLERY[3]], [GALLERY[1], GALLERY[4]], [GALLERY[2]]]
  return (
    <section className="gallery" ref={ref} aria-labelledby="gallery-head">
      <div className="wrap">
        <h2 id="gallery-head" className="section-head section-head--center"><Line>{t.gallery.head}</Line></h2>
        <Divider className="divider--head" />
        <div className="gallery__grid">
          {cols.map((col, c) => (
            <motion.div key={c} className={'gallery__col gallery__col--' + c} style={{ y: c === 1 ? down : up }}>
              {col.map((p) => (
                <Photo key={p.src} src={p.src} w={p.w} h={p.h} alt={t.gallery.alt}
                  className={p.w > p.h ? 'photo--land' : 'photo--port'} />
              ))}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Its own component: it ticks every second, and only it re-renders.
function Countdown({ t, lang }) {
  const left = useCountdown(WEDDING_AT)
  if (!left) return null
  const num = new Intl.NumberFormat(lang === 'gu' ? 'gu-IN-u-nu-gujr' : 'en-IN', { minimumIntegerDigits: 2 })
  return (
    <section className="count" aria-labelledby="count-head">
      <div className="wrap">
        <h2 id="count-head" className="count__head"><Line>{t.countdown.head}</Line></h2>
        <dl className="count__grid">
          {left.map((v, i) => (
            <Fade key={i} delay={i * 0.1}>
              <dt>{t.countdown.units[i]}</dt>
              <dd>{num.format(v)}</dd>
            </Fade>
          ))}
        </dl>
      </div>
    </section>
  )
}

export default function App() {
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('lang') === 'gu' ? 'gu' : 'en' } catch { return 'en' } })
  const [open, setOpen] = useState(false)
  const cut = useMotionValue(0)
  const card = { x: useMotionValue(0), y: useMotionValue(0), scale: useMotionValue(1), zIndex: useMotionValue('auto'), cut }
  const t = content[lang]
  const reduce = useReducedMotion()

  useEffect(() => { document.documentElement.lang = lang }, [lang])

  useEffect(() => {
    // Phones keep their own scrolling: it is smoother there and costs nothing.
    if (reduce || matchMedia('(pointer: coarse)').matches) return
    let raf, gone = false
    import('lenis').then(({ default: Lenis }) => {
      if (gone) return
      lenis = new Lenis({ anchors: true, lerp: 0.09 })
      if (document.documentElement.classList.contains('is-locked')) lenis.stop()
      raf = requestAnimationFrame(function loop(time) { lenis.raf(time); raf = requestAnimationFrame(loop) })
    })
    return () => { gone = true; cancelAnimationFrame(raf); lenis?.destroy(); lenis = null }
  }, [reduce])

  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', !open)
    if (open) lenis?.start(); else lenis?.stop()
  }, [open, reduce])

  // Music starts with the tap that opens the envelope, since browsers only allow sound after a tap.
  const audio = useRef(null)
  const [music, setMusic] = useState('off') // 'none' once the file fails to load: the button goes away
  const play = () => audio.current?.play().then(() => setMusic('on'), () => {})
  const toggleMusic = () => { if (music === 'on') { audio.current.pause(); setMusic('off') } else play() }
  useEffect(() => {
    if (music !== 'on') return
    const away = () => { if (document.hidden) audio.current.pause(); else audio.current.play().catch(() => {}) }
    document.addEventListener('visibilitychange', away)
    return () => document.removeEventListener('visibilitychange', away)
  }, [music])

  const pick = (l) => { setLang(l); saveLang(l); play() }
  const toggle = () => { const l = lang === 'en' ? 'gu' : 'en'; setLang(l); saveLang(l) }

  return (
    <>
      {!open && <Gate card={card} onPick={pick} onOpen={() => setOpen(true)} />}

      <a className="skip" href="#main">{t.skip}</a>
      <header className="nav" inert={!open}>
        <a className="nav__mono" href="#top" aria-label="Harikrishna & Bindiya">H<span aria-hidden="true">&amp;</span>B</a>
        <div className="nav__end">
          {music !== 'none' && (
            <button className="nav__music" type="button" onClick={toggleMusic} aria-pressed={music === 'on'} aria-label={music === 'on' ? t.music.pause : t.music.play}>
              <span className="eq" aria-hidden="true"><i /><i /><i /><i /></span>
            </button>
          )}
          <button className="nav__lang" type="button" onClick={toggle} aria-label={t.switchLabel} lang={lang === 'en' ? 'gu' : 'en'}>{t.switchTo}</button>
        </div>
      </header>
      <audio ref={audio} src="/music/ordinary.mp3" loop preload="none" onError={() => setMusic('none')} />

      <main id="main" inert={!open}>
        <Hero t={t} card={card} />

        <section className="letter" aria-labelledby="shlok">
          <Toran />
          <div className="wrap letter__wrap">
            <Mandala className="mandala--tl" /><Mandala className="mandala--tr" />
            <Mandala className="mandala--bl" /><Mandala className="mandala--br" />
            <Fade><p className="letter__blessing">{BLESSING}</p></Fade>
            <h2 id="shlok" className="letter__shlok" lang="sa">
              <Line>{SHLOK[0]}</Line>
              <Line delay={0.12}>{SHLOK[1]}</Line>
            </h2>
            <Divider />
            <Fade><p className="letter__inv">{t.letter.invocations.map((s) => <span key={s}>{s}</span>)}</p></Fade>
            <div className="letter__body">
              {t.letter.lines.map((l) => l.name
                ? <p key={l.t} className="letter__name"><Line>{l.t}</Line></p>
                : <Fade key={l.t}><p className="letter__line">{l.t}</p></Fade>)}
            </div>
          </div>
        </section>

        <Countdown t={t} lang={lang} />

        <Events t={t} />
        <Gallery t={t} />

        <section className="places" aria-labelledby="places-head">
          <div className="wrap">
            <h2 id="places-head" className="section-head"><Line>{t.places.head}</Line></h2>
            <div className="places__grid">
              {['wedding', 'home'].map((key, i) => (
                <Fade key={key} className="place" delay={i * 0.1}>
                  {/* A still view of the place; tapping it opens Maps, the same as the button below. */}
                  <a className="place__map" href={MAPS[key]} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">
                    <iframe src={EMBED[key]} title={t.places[key].title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" inert />
                  </a>
                  <h3>{t.places[key].title}</h3>
                  <address>{t.places[key].lines.map((l) => <span key={l}>{l}</span>)}</address>
                  <a className="btn" href={MAPS[key]} target="_blank" rel="noreferrer">{t.places.directions}</a>
                </Fade>
              ))}
              <Fade className="place place--host" delay={0.2}>
                <p className="place__label">{t.places.host}</p>
                <h3>{t.places.hostName}</h3>
                <ul className="phones">
                  {PHONES.map((p) => <li key={p}><a className="link" href={`tel:+91${p}`} aria-label={`${t.places.call} ${p}`}>{p}</a></li>)}
                </ul>
              </Fade>
            </div>
          </div>
        </section>

        <section className="family" aria-labelledby="family-head">
          <Mandala className="mandala--big" />
          <div className="wrap family__wrap">
            <div className="family__text">
              <h2 id="family-head" className="section-head"><Line>{t.family.head}</Line></h2>
              <Divider className="divider--head" />
              <Fade><ul>{t.family.hosts.map((h) => <li key={h}>{h}</li>)}</ul></Fade>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer" inert={!open}>
        <Toran />
        <Mandala className="mandala--big" />
        <div className="wrap">
          <p className="footer__mono" aria-hidden="true"><Line>H&amp;B</Line></p>
          <p className="footer__blessing">{BLESSING}</p>
          <p className="footer__sign">{t.footer.sign}</p>
        </div>
      </footer>
    </>
  )
}
