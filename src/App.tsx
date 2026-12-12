import { useEffect, useRef, useState, FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { T, Lang } from './i18n'

const IDS = ['home', 'about', 'services', 'projects', 'team', 'contact']
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

type Theme = 'dark' | 'light'
const Logo = ({ n, theme, cls }: { n: string; theme: Theme; cls?: string }) => (
  <img className={cls} src={`${import.meta.env.BASE_URL}brand/${n}_color-on-${theme}.svg`} alt="MTY Tech" draggable={false} />
)

/* Scroll-controlled intro: progress is derived from scroll position only (no timers). */
function Intro({ t }: { t: typeof T.en }) {
  const ref = useRef<HTMLDivElement>(null)
  const [p, setP] = useState(0)
  useEffect(() => {
    const f = () => {
      const r = ref.current!.getBoundingClientRect()
      setP(clamp(-r.top / (r.height - innerHeight)))
    }
    f()
    addEventListener('scroll', f, { passive: true })
    addEventListener('resize', f)
    return () => { removeEventListener('scroll', f); removeEventListener('resize', f) }
  }, [])
  const col = ['var(--rose)', 'var(--blue)', '#fff']
  const g = 1 - ease(seg(p, 0.42, 0.7))
  const tech = ease(seg(p, 0.72, 0.84))
  const tag = ease(seg(p, 0.86, 0.98))
  return (
    <div className="intro" ref={ref} dir="ltr">
      <div className="stage">
        <div className="hud">MTY / 01<span>{Math.round(p * 100).toString().padStart(3, '0')}</span></div>
        <div className="mark">
          <div className="letters" style={{ gap: `calc(${g} * var(--gx))` }}>
            {['M', 'T', 'Y'].map((l, i) => {
              const s0 = i * 0.12 - 0.12
              const a = ease(seg(p, s0, s0 + 0.14))
              return (
                <div key={l} className="col" style={{ opacity: a, transform: `translateY(${(1 - a) * 48}px) scale(${0.9 + a * 0.1})`, color: col[i] }}>
                  {l}
                  <small style={{ opacity: a * (1 - seg(p, 0.34, 0.44)) }}>{t.words[i]}</small>
                </div>
              )
            })}
            <div className="tech" style={{ maxWidth: `${tech * 3.4}em`, opacity: tech }}>Tech</div>
          </div>
          <p className="tagline" style={{ opacity: tag, transform: `translateY(${(1 - tag) * 16}px)` }}>{T.en.tag}</p>
        </div>
        <div className="bar"><i style={{ width: `${p * 100}%` }} /></div>
        <div className="hint" style={{ opacity: 1 - seg(p, 0, 0.04) }}>{t.scroll} ↓</div>
        <button className="skip" onClick={() => document.getElementById('home')?.scrollIntoView()}>{t.skip} →</button>
      </div>
    </div>
  )
}

const Screen = ({ v }: { v: number }) => (
  <div className={`scr v${v}`}>
    <div className="sb"><i /><i /><i /><b /></div>
    <div className="sbody">
      <div className="s1"><u /><u /><em /></div>
      <div className="s2"><img src={`${import.meta.env.BASE_URL}brand/icon_color-on-dark.svg`} alt="" /></div>
      <div className="s3"><span /><span /><span /></div>
    </div>
  </div>
)
const Laptop = ({ v }: { v: number }) => (
  <div className="laptop"><div className="lid"><Screen v={v} /></div><div className="base" /></div>
)

function Section({ id, k, h, children }: { id: string; k: string; h: string; children: React.ReactNode }) {
  return (
    <section id={id} className="sec">
      <div className="wrap">
        <header className="rv"><span className="kick">{k}</span><h2>{h}</h2></header>
        {children}
      </div>
    </section>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => (document.documentElement.lang === 'ar' ? 'ar' : 'en'))
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))
  const [active, setActive] = useState('home')
  const [navOn, setNavOn] = useState(false)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', msg: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const pageRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const busy = useRef(false)
  const t = T[lang]

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('mty-theme', theme) } catch { /* storage unavailable */ }
  }, [theme])

  useEffect(() => {
    const f = () => {
      const h = document.getElementById('home')!
      setNavOn(reduce || h.getBoundingClientRect().top < innerHeight * 0.6)
      let cur = 'home'
      IDS.forEach((id) => { if (document.getElementById(id)!.getBoundingClientRect().top < innerHeight * 0.4) cur = id })
      setActive(cur)
    }
    f()
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: 0.12 })
    document.querySelectorAll('.rv').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  /* 3D screen flip: rotate to edge-on, swap language + direction, rotate back. */
  const flip = async () => {
    if (busy.current) return
    busy.current = true
    const next: Lang = lang === 'en' ? 'ar' : 'en'
    const els = [pageRef.current!, navRef.current!]
    pageRef.current!.style.transformOrigin = `50% ${scrollY + innerHeight / 2}px`
    const run = (a: number, b: number, easing: string) =>
      Promise.all(els.map((e) => e.animate(
        [{ transform: `perspective(1600px) rotateY(${a}deg)` }, { transform: `perspective(1600px) rotateY(${b}deg)` }],
        { duration: reduce ? 1 : 320, easing, fill: 'forwards' }).finished))
    await run(0, 90, 'cubic-bezier(.5,0,.9,.6)')
    flushSync(() => setLang(next))
    document.documentElement.lang = next
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr'
    try { localStorage.setItem('mty-lang', next) } catch { /* storage unavailable */ }
    await run(-90, 0, 'cubic-bezier(.1,.4,.5,1)')
    els.forEach((e) => { e.getAnimations().forEach((a) => a.cancel()); e.style.transformOrigin = '' })
    busy.current = false
  }

  const go = (id: string) => { setOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }) }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const c = t.contact
    const er: Record<string, string> = {}
    if (!form.name.trim()) er.name = c.req
    if (!form.email.trim()) er.email = c.req
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) er.email = c.bad
    if (!form.msg.trim()) er.msg = c.req
    setErr(er)
    setDone(Object.keys(er).length === 0)
    // TODO: connect a real service here (Formspree, EmailJS, or your own API endpoint).
  }
  const field = (k: 'name' | 'email' | 'msg', label: string, area = false) => (
    <label className={err[k] ? 'bad' : ''}>
      <span>{label}</span>
      {area
        ? <textarea rows={5} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
        : <input type={k === 'email' ? 'email' : 'text'} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />}
      {err[k] && <em>{err[k]}</em>}
    </label>
  )

  return (
    <>
      <nav ref={navRef} className={`nav ${navOn ? 'on' : ''}`}>
        <div className="wrap navin">
          <a href="#home" onClick={(e) => { e.preventDefault(); go('home') }}><Logo n="logo-horizontal" theme={theme} cls="navlogo" /></a>
          <ul className={open ? 'open' : ''}>
            {IDS.map((id, i) => (
              <li key={id}><a href={`#${id}`} className={active === id ? 'act' : ''} onClick={(e) => { e.preventDefault(); go(id) }}>{t.nav[i]}</a></li>
            ))}
          </ul>
          <div className="tools">
            <button className="pill" onClick={flip}>{t.langBtn}</button>
            <button className="pill ic" aria-label={t.theme} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀' : '☾'}</button>
            <button className="pill ic burger" aria-label={t.menu} onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
          </div>
        </div>
      </nav>

      <div ref={pageRef} className="page">
        {!reduce && <Intro t={t} />}

        <header id="home" className="hero">
          <div className="wrap herogrid">
            <div className="rv">
              <span className="kick">{t.tag}</span>
              <h1>{t.hero.a}<br /><b>{t.hero.b}</b></h1>
              <p className="lead">{t.hero.p}</p>
              <div className="btns">
                <button className="btn solid" onClick={() => go('contact')}>{t.hero.c1}</button>
                <button className="btn ghost" onClick={() => go('projects')}>{t.hero.c2}</button>
              </div>
            </div>
            <div className="art rv" aria-hidden="true">
              <div className="frame2" />
              <div className="win">
                <div className="wbar"><i /><i /><i /><b /></div>
                <div className="wscr"><img src={`${import.meta.env.BASE_URL}brand/icon_color-on-dark.svg`} alt="" /><span /><span /><div><i /><i /><i /></div></div>
              </div>
            </div>
          </div>
        </header>

        <Section id="about" k={t.about.k} h={t.about.h}>
          <div className="aboutgrid">
            <div className="rv"><p className="lead">{t.about.p1}</p><p className="lead">{t.about.p2}</p></div>
            <div className="mty">
              {t.about.pills.map(([l, w, d], i) => (
                <div className="card rv" key={l} style={{ '--c': ['var(--rose)', 'var(--blue)', 'var(--fg)'][i] } as React.CSSProperties}>
                  <strong>{l}</strong><h3>{w}</h3><p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </Section>

        <Section id="services" k={t.services.k} h={t.services.h}>
          <div className="grid3">
            {t.services.items.map(([h, d], i) => (
              <article className="card rv" key={h} style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
                <span className="num">0{i + 1}</span><h3>{h}</h3><p>{d}</p>
              </article>
            ))}
          </div>
        </Section>

        <Section id="projects" k={t.projects.k} h={t.projects.h}>
          <p className="note rv">{t.projects.note}</p>
          <div className="grid3">
            {t.projects.items.map(([h, c, d], i) => (
              <article className="proj rv" key={h} style={{ transitionDelay: `${i * 80}ms` }}>
                <Laptop v={i} />
                <span className="tagc">{c}</span><h3>{h}</h3><p>{d}</p>
              </article>
            ))}
          </div>
        </Section>

        <Section id="approach" k={t.approach.k} h={t.approach.h}>
          <ol className="steps">
            {t.approach.steps.map(([h, d], i) => (
              <li className="rv" key={h} style={{ transitionDelay: `${i * 70}ms` }}>
                <span className="dot">{i + 1}</span><h3>{h}</h3><p>{d}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="why" k={t.why.k} h={t.why.h}>
          <div className="grid3">
            {t.why.items.map(([h, d], i) => (
              <div className="card slim rv" key={h} style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
                <span className="bar2" style={{ background: i % 2 ? 'var(--blue)' : 'var(--rose)' }} /><h3>{h}</h3><p>{d}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="team" k={t.team.k} h={t.team.h}>
          <div className="grid3">
            {t.team.names.map((n, i) => (
              <article className={`tcard rv c${i}`} key={n} style={{ transitionDelay: `${i * 80}ms` }}>
                <div className="tart"><span>{n[0]}</span></div>
                <h3 dir="ltr">{n}</h3>
              </article>
            ))}
          </div>
        </Section>

        <Section id="contact" k={t.contact.k} h={t.contact.h}>
          <div className="contactgrid">
            <p className="lead rv">{t.contact.p}</p>
            <form className="form rv" onSubmit={submit} noValidate>
              {field('name', t.contact.name)}
              {field('email', t.contact.email)}
              {field('msg', t.contact.msg, true)}
              <button className="btn solid" type="submit">{t.contact.send}</button>
              {done && <p className="ok" role="status">{t.contact.ok}</p>}
            </form>
          </div>
        </Section>

        <footer className="foot">
          <div className="wrap footgrid">
            <div><Logo n={lang === 'ar' ? 'logo-arabic' : 'logo-primary-en'} theme={theme} cls="footlogo" /></div>
            <div><h4>{t.footer.links}</h4>{IDS.map((id, i) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); go(id) }}>{t.nav[i]}</a>)}</div>
          </div>
          <div className="wrap copy">© {new Date().getFullYear()} MTY Tech. {t.footer.rights}</div>
        </footer>
      </div>
    </>
  )
}
