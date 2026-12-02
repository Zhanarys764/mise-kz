import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight, Camera, Check, ChefHat, ChevronDown, CreditCard, Link2, ListChecks, Mail, MapPin, Menu, Mic,
  Phone, ShoppingBasket, Sparkles, Timer, X,
} from 'lucide-react'
import { RECIPES } from '../data/recipes'
import { useStore } from '../store'
import { LangSwitch, Logo, useToast } from '../components/ui'
import { SwipeDeck } from '../components/RecipeCard'
import { DAYS } from '../i18n'
import { findFreeSlot, tr } from '../lib/logic'
import { Bento } from './Bento'
import type { Tab } from '../app/Workspace'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

export function Landing({ onOpenApp }: { onOpenApp: (tab?: Tab) => void }) {
  return (
    <div className="min-h-screen bg-cream">
      <Header onOpenApp={onOpenApp} />
      <Hero onOpenApp={onOpenApp} />
      <HowItWorks />
      <Bento />
      <Pricing onOpenApp={onOpenApp} />
      <Faq />
      <Footer onOpenApp={onOpenApp} />
    </div>
  )
}

function Header({ onOpenApp }: { onOpenApp: (tab?: Tab) => void }) {
  const { t } = useStore()
  const [open, setOpen] = useState(false)
  const links: [string, string][] = [['#how', t('howItWorks')], ['#features', t('features')], ['#pricing', t('pricing')], ['#faq', t('faq')]]
  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/60 bg-cream/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo onClick={() => window.scrollTo({ top: 0 })} />
        <nav className="hidden items-center gap-7 text-sm font-medium text-zinc-600 md:flex">
          {links.map(([href, label]) => <a key={href} href={href} className="transition hover:text-ink">{label}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <LangSwitch />
          <button onClick={() => onOpenApp()} className="hidden items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700 sm:flex">
            {t('openApp')} <ArrowRight className="size-4" />
          </button>
          <button onClick={() => setOpen(!open)} className="rounded-full p-2 md:hidden" aria-label="menu">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-zinc-200 md:hidden">
            <div className="flex flex-col gap-1 px-4 py-3">
              {links.map(([href, label]) => (
                <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 font-medium hover:bg-white">{label}</a>
              ))}
              <button onClick={() => onOpenApp()} className="mt-2 flex items-center justify-center gap-2 rounded-full bg-sage px-4 py-3 font-semibold text-white">
                {t('openApp')} <ArrowRight className="size-4" />
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

function Hero({ onOpenApp }: { onOpenApp: (tab?: Tab) => void }) {
  const { s, t, addToPlan } = useStore()
  const toast = useToast()
  const [order, setOrder] = useState(() => RECIPES.filter((r) => r.halal).map((r) => r.id))
  const deck = order.map((id) => RECIPES.find((r) => r.id === id)!)

  return (
    <section className="grain relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
        <motion.div {...fadeUp}>
          <span className="inline-flex items-center gap-2 rounded-full border border-sage/20 bg-white px-3 py-1 text-xs font-semibold text-sage shadow-soft">
            <Sparkles className="size-3.5" /> {t('heroBadge')}
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] text-ink sm:text-5xl lg:text-6xl">
            {t('heroTitleA')} <span className="italic text-sage">{t('heroTitleB')}</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-600">{t('heroSub')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={() => onOpenApp('swipe')} className="flex items-center gap-2 rounded-full bg-sage px-6 py-3.5 font-semibold text-white shadow-soft transition hover:bg-sage-700 active:scale-[0.98]">
              {t('heroCta')} <ArrowRight className="size-4" />
            </button>
            <a href="#how" className="rounded-full border border-zinc-300 bg-white px-6 py-3.5 font-semibold text-ink transition hover:border-zinc-400">{t('heroCta2')}</a>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
            {[['3', t('heroStat1')], ['21', t('heroStat2')], ['₸', t('heroStat3')]].map(([n, l]) => (
              <div key={l}>
                <dt className="font-display text-3xl font-bold text-saffron">{n}</dt>
                <dd className="mt-1 text-xs leading-snug text-zinc-500">{l}</dd>
              </div>
            ))}
          </dl>
        </motion.div>

        <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.15 }} className="relative">
          <div className="absolute -inset-6 -z-10 rounded-[48px] bg-gradient-to-br from-sage-100 via-white to-saffron-100 blur-2xl" />
          <p className="mb-4 text-center text-sm font-medium text-zinc-500">👆 {t('previewHint')}</p>
          <SwipeDeck compact height="h-[470px]" recipes={deck}
            onSwipe={(r, dir, servings) => {
              setOrder((o) => [...o.slice(1), o[0]])
              if (dir === 'right') {
                const slot = findFreeSlot(s.plan, r)
                if (slot) {
                  addToPlan(r.id, slot.day, slot.meal, servings)
                  toast(t('addedTo', { dish: tr(r.title, s.lang), day: DAYS[s.lang][slot.day], meal: t(slot.meal) }))
                } else toast(t('planFull'), 'info')
              }
            }} />
        </motion.div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const { t } = useStore()
  const steps = [
    { icon: Link2, title: t('s1t'), desc: t('s1d'), tags: ['TikTok', 'Reels', 'YouTube', <Camera key="c" className="size-3.5" />] },
    { icon: ChefHat, title: t('s2t'), desc: t('s2d'), tags: ['☪ Halal', '≤ 5 000 ₸', '⏱ 30 min'] },
    { icon: ShoppingBasket, title: t('s3t'), desc: t('s3d'), tags: ['Magnum', 'Small', 'Galmart', 'Arbuz.kz'] },
    { icon: Mic, title: t('s4t'), desc: t('s4d'), tags: ['«Дальше»', '«Повтори»', <Timer key="t" className="size-3.5" />] },
  ]
  return (
    <section id="how" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="max-w-2xl">
          <h2 className="font-display text-3xl font-bold sm:text-5xl">{t('howTitle')}</h2>
          <p className="mt-4 text-lg text-zinc-600">{t('howSub')}</p>
        </motion.div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((st, i) => (
            <motion.div key={i} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}
              className="group relative rounded-3xl border border-zinc-100 bg-cream p-6 transition hover:-translate-y-1 hover:shadow-lift">
              <div className="flex items-center justify-between">
                <span className="font-display text-4xl font-bold text-zinc-200 transition group-hover:text-saffron">0{i + 1}</span>
                <span className="grid size-11 place-items-center rounded-2xl bg-white text-sage shadow-soft"><st.icon className="size-5" /></span>
              </div>
              <h3 className="mt-6 text-lg font-bold">{st.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{st.desc}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {st.tags.map((tag, k) => (
                  <span key={k} className="inline-flex items-center rounded-full bg-white px-2.5 py-1 text-xs font-medium text-zinc-600">{tag}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Pricing({ onOpenApp }: { onOpenApp: (tab?: Tab) => void }) {
  const { t } = useStore()
  const toast = useToast()
  const [yearly, setYearly] = useState(false)
  const plans = [
    { name: t('freeName'), price: t('freePrice'), period: '', desc: t('freeDesc'), feats: [t('freeF1'), t('freeF2'), t('freeF3'), t('freeF4')], cta: t('choose'), hot: false, onClick: () => onOpenApp('swipe') },
    {
      name: t('proName'), price: yearly ? '14 990 ₸' : '1 990 ₸', period: yearly ? t('perYear') : t('perMonth'), desc: t('proDesc'),
      feats: [t('proF1'), t('proF2'), t('proF3'), t('proF4')], cta: t('startTrial'), hot: true, trial: t('proTrial'),
      onClick: () => { toast(`${t('proName')} — ${t('proTrial')} ✓`); onOpenApp('swipe') },
    },
    { name: t('horecaName'), price: '9 990 ₸', period: t('perMonth'), desc: t('horecaDesc'), feats: [t('horecaF1'), t('horecaF2'), t('horecaF3'), t('horecaF4')], cta: t('contactSales'), hot: false, onClick: () => { window.location.href = 'mailto:horeca@mise.kz?subject=Mise%20HoReCa' } },
  ]
  return (
    <section id="pricing" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="text-center">
          <h2 className="font-display text-3xl font-bold sm:text-5xl">{t('pricingTitle')}</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-600">{t('pricingSub')}</p>
          <div className="mt-8 inline-flex rounded-full bg-zinc-100 p-1 text-sm font-semibold">
            {[false, true].map((y) => (
              <button key={String(y)} onClick={() => setYearly(y)} className={`relative rounded-full px-5 py-2 transition ${yearly === y ? 'text-white' : 'text-zinc-600'}`}>
                {yearly === y && <motion.span layoutId="billing" className="absolute inset-0 rounded-full bg-ink" />}
                <span className="relative">{y ? t('yearly') : t('monthly')} {y && <span className="ml-1 rounded-full bg-saffron px-1.5 py-0.5 text-[10px] text-white">{t('save37')}</span>}</span>
              </button>
            ))}
          </div>
        </motion.div>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {plans.map((p, i) => (
            <motion.div key={p.name} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}
              className={`relative flex flex-col rounded-3xl p-7 ${p.hot ? 'bg-ink text-white shadow-lift lg:-translate-y-3' : 'border border-zinc-200 bg-cream'}`}>
              {p.hot && <span className="absolute -top-3 left-7 rounded-full bg-saffron px-3 py-1 text-xs font-bold text-white">{t('popular')}</span>}
              <h3 className="text-lg font-bold">{p.name}</h3>
              <p className={`mt-1 text-sm ${p.hot ? 'text-zinc-400' : 'text-zinc-500'}`}>{p.desc}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold">{p.price}</span>
                <span className={p.hot ? 'text-zinc-400' : 'text-zinc-500'}>{p.period}</span>
              </div>
              {'trial' in p && p.trial && <span className="mt-2 inline-block w-fit rounded-full bg-sage/20 px-2.5 py-0.5 text-xs font-semibold text-green-300">{p.trial}</span>}
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {p.feats.map((f) => (
                  <li key={f} className="flex gap-2.5"><Check className={`mt-0.5 size-4 shrink-0 ${p.hot ? 'text-green-400' : 'text-sage'}`} />{f}</li>
                ))}
              </ul>
              <button onClick={p.onClick} className={`mt-8 rounded-full px-5 py-3 font-semibold transition active:scale-[0.98] ${p.hot ? 'bg-sage text-white hover:bg-sage-700' : 'bg-white text-ink ring-1 ring-zinc-200 hover:ring-zinc-400'}`}>
                {p.cta}
              </button>
            </motion.div>
          ))}
        </div>
        <p className="mt-10 flex flex-wrap items-center justify-center gap-2 text-center text-sm text-zinc-500">
          <CreditCard className="size-4" /> {t('payments')}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {['Kaspi Pay', 'Apple Pay', 'Google Pay', 'Visa', 'Mastercard'].map((p) => (
            <span key={p} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${p === 'Kaspi Pay' ? 'bg-[#F14635] text-white' : 'bg-zinc-100 text-zinc-700'}`}>{p}</span>
          ))}
        </div>
      </div>
    </section>
  )
}

function Faq() {
  const { t } = useStore()
  const [open, setOpen] = useState<number | null>(0)
  const items = [1, 2, 3, 4, 5].map((i) => [t(`q${i}` as 'q1'), t(`a${i}` as 'a1')])
  return (
    <section id="faq" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <motion.h2 {...fadeUp} className="text-center font-display text-3xl font-bold sm:text-5xl">{t('faqTitle')}</motion.h2>
        <div className="mt-10 space-y-3">
          {items.map(([q, a], i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
              <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold">
                {q}
                <ChevronDown className={`size-5 shrink-0 text-zinc-400 transition ${open === i ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    <p className="px-5 pb-5 leading-relaxed text-zinc-600">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Footer({ onOpenApp }: { onOpenApp: (tab?: Tab) => void }) {
  const { t } = useStore()
  return (
    <footer className="bg-ink text-zinc-400">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">{t('footerTag')}</p>
          <button onClick={() => onOpenApp()} className="mt-6 flex items-center gap-2 rounded-full bg-sage px-5 py-2.5 text-sm font-semibold text-white hover:bg-sage-700">
            {t('openApp')} <ArrowRight className="size-4" />
          </button>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">{t('product')}</h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li><button onClick={() => onOpenApp('swipe')} className="hover:text-white">{t('tabSwipe')}</button></li>
            <li><button onClick={() => onOpenApp('plan')} className="hover:text-white">{t('planTitle')}</button></li>
            <li><button onClick={() => onOpenApp('shop')} className="hover:text-white">{t('shopTitle')}</button></li>
            <li><button onClick={() => onOpenApp('cook')} className="hover:text-white">{t('cookTitle')}</button></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">{t('contacts')}</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex gap-2"><MapPin className="size-4 shrink-0 text-saffron" />{t('almatyAddr')}</li>
            <li className="flex gap-2"><MapPin className="size-4 shrink-0 text-saffron" />{t('astanaAddr')}</li>
            <li className="flex gap-2"><Phone className="size-4 shrink-0 text-saffron" /><a href="tel:+77270000000" className="hover:text-white">+7 (727) 000-00-00</a></li>
            <li className="flex gap-2"><Mail className="size-4 shrink-0 text-saffron" /><a href="mailto:hello@mise.kz" className="hover:text-white">hello@mise.kz</a></li>
            <li className="flex gap-2"><ListChecks className="size-4 shrink-0 text-saffron" />WhatsApp · Telegram</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-zinc-800 py-5 text-center text-xs">{t('rights')}</div>
    </footer>
  )
}
