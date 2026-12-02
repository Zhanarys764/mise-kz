import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check, ChevronLeft, ChevronRight, Clock, ListChecks, Mic, MicOff, Pause, Play, RotateCcw, Sun, Timer as TimerIcon, Volume2, X,
} from 'lucide-react'
import type { Lang, Recipe } from '../data/recipes'
import { recipeTime } from '../data/recipes'
import { useStore } from '../store'
import { RecipeImage, Stepper, useToast } from '../components/ui'
import { MEALS, formatQty, getIng, tr } from '../lib/logic'

/* ---------- выбор блюда ---------- */
export function CookTab({ cookId, setCookId }: { cookId: string | null; setCookId: (id: string | null) => void }) {
  const { s, t, recipes, byId } = useStore()
  const fromPlan = useMemo(() => {
    const ids = new Set<string>()
    s.plan.forEach((d) => MEALS.forEach((m) => { const sl = d[m]; if (sl && byId[sl.recipeId]) ids.add(sl.recipeId) }))
    return [...ids].map((id) => byId[id])
  }, [s.plan, byId])

  const recipe = cookId ? byId[cookId] : null
  // портал: fixed-оверлей не должен зависеть от transform родительской анимации
  if (recipe) return createPortal(<CookSession key={recipe.id} recipe={recipe} onExit={() => setCookId(null)} />, document.body)

  const Card = ({ r }: { r: Recipe }) => (
    <button onClick={() => setCookId(r.id)} className="group overflow-hidden rounded-3xl border border-zinc-100 bg-white text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
      <RecipeImage recipe={r} className="h-32 w-full transition duration-500 group-hover:scale-105" />
      <div className="p-3">
        <p className="line-clamp-1 font-semibold">{tr(r.title, s.lang)}</p>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500"><Clock className="size-3" /> {recipeTime(r)} {t('min')} · {r.steps.length} {t('step').toLowerCase()}</p>
      </div>
    </button>
  )

  return (
    <div>
      <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('cookTitle')}</h1>
      <p className="mt-1 text-zinc-500">{t('cookSub')}</p>
      {fromPlan.length > 0 && (
        <>
          <h2 className="mt-8 text-sm font-semibold uppercase tracking-wider text-zinc-400">{t('fromPlan')}</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{fromPlan.map((r) => <Card key={r.id} r={r} />)}</div>
        </>
      )}
      <h2 className="mt-8 text-sm font-semibold uppercase tracking-wider text-zinc-400">{t('allRecipes')}</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{recipes.map((r) => <Card key={r.id} r={r} />)}</div>
    </div>
  )
}

/* ---------- звук ---------- */
let audioCtx: AudioContext | null = null
function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    audioCtx = audioCtx ?? new Ctx()
    const ctx = audioCtx
    ;[0, 0.35, 0.7].forEach((delay) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = 880
      g.gain.setValueAtTime(0.0001, ctx.currentTime + delay)
      g.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + delay + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + 0.28)
      o.connect(g).connect(ctx.destination)
      o.start(ctx.currentTime + delay)
      o.stop(ctx.currentTime + delay + 0.3)
    })
    navigator.vibrate?.([200, 100, 200])
  } catch { /* звук недоступен */ }
}

const SPEECH_LANG: Record<Lang, string> = { ru: 'ru-RU', kz: 'kk-KZ', en: 'en-US' }

function speak(text: string, lang: Lang) {
  try {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang === 'kz' ? 'ru-RU' : SPEECH_LANG[lang]
    window.speechSynthesis.speak(u)
  } catch { /* нет синтеза речи */ }
}

const fmt = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`

type TimerState = { remaining: number; total: number; running: boolean }
type Cmd = 'next' | 'prev' | 'repeat' | 'timer'

/* ---------- сессия готовки ---------- */
function CookSession({ recipe: r, onExit }: { recipe: Recipe; onExit: () => void }) {
  const { s, t } = useStore()
  const toast = useToast()
  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState(false)
  const [servings, setServings] = useState(() => {
    for (const d of s.plan) for (const m of MEALS) if (d[m]?.recipeId === r.id) return d[m]!.servings
    return s.servings
  })
  const [checked, setChecked] = useState<string[]>([])
  const [showIngs, setShowIngs] = useState(false)
  const [timers, setTimers] = useState<Record<number, TimerState>>({})
  const [voiceOn, setVoiceOn] = useState(false)
  const [voiceOk, setVoiceOk] = useState(true)
  const [heard, setHeard] = useState('')
  const [wake, setWake] = useState(false)

  const step = r.steps[idx]
  const last = idx === r.steps.length - 1
  const timer = timers[idx] ?? { remaining: step.min * 60, total: step.min * 60, running: false }

  /* тиканье всех таймеров */
  useEffect(() => {
    const id = setInterval(() => {
      setTimers((prev) => {
        let changed = false
        const next: Record<number, TimerState> = { ...prev }
        for (const k of Object.keys(prev)) {
          const i = Number(k)
          const tm = prev[i]
          if (!tm.running) continue
          changed = true
          const rem = tm.remaining - 1
          if (rem <= 0) {
            next[i] = { ...tm, remaining: 0, running: false }
            beep()
            setTimeout(() => toast(t('timerDone', { n: i + 1 }), 'info'), 0)
          } else next[i] = { ...tm, remaining: rem }
        }
        return changed ? next : prev
      })
    }, 1000)
    return () => clearInterval(id)
  }, [t, toast])

  /* экран не гаснет */
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null
    const nav = navigator as Navigator & { wakeLock?: { request: (k: 'screen') => Promise<{ release: () => Promise<void> }> } }
    nav.wakeLock?.request('screen').then((l) => { lock = l; setWake(true) }).catch(() => setWake(false))
    return () => { lock?.release().catch(() => {}) }
  }, [])

  const toggleTimer = useCallback((i = idx) => {
    setTimers((prev) => {
      const st = r.steps[i]
      const cur = prev[i] ?? { remaining: st.min * 60, total: st.min * 60, running: false }
      if (cur.remaining === 0) return { ...prev, [i]: { ...cur, remaining: cur.total, running: true } }
      return { ...prev, [i]: { ...cur, running: !cur.running } }
    })
  }, [idx, r.steps])

  const resetTimer = () => setTimers((p) => ({ ...p, [idx]: { remaining: step.min * 60, total: step.min * 60, running: false } }))

  const go = useCallback((dir: 1 | -1) => {
    if (dir === 1 && idx === r.steps.length - 1) { setDone(true); beep(); return }
    setIdx((i) => Math.min(r.steps.length - 1, Math.max(0, i + dir)))
  }, [idx, r.steps.length])

  const run = useCallback((cmd: Cmd, label?: string) => {
    if (label) { setHeard(label); setTimeout(() => setHeard(''), 1800) }
    if (cmd === 'next') go(1)
    if (cmd === 'prev') go(-1)
    if (cmd === 'repeat') speak(tr(r.steps[idx].t, s.lang), s.lang)
    if (cmd === 'timer') toggleTimer()
  }, [go, idx, r.steps, s.lang, toggleTimer])

  /* клавиатура */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === ' ') { e.preventDefault(); toggleTimer() }
      if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [go, toggleTimer, onExit])

  /* распознавание речи */
  const runRef = useRef(run)
  runRef.current = run
  useEffect(() => {
    if (!voiceOn) return
    type SR = { lang: string; continuous: boolean; interimResults: boolean; start: () => void; stop: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>>; resultIndex: number }) => void; onerror: () => void; onend: () => void }
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }
    const Ctor = W.SpeechRecognition || W.webkitSpeechRecognition
    if (!Ctor) { setVoiceOk(false); return }
    let active = true
    const rec = new Ctor()
    rec.lang = SPEECH_LANG[s.lang]
    rec.continuous = true
    rec.interimResults = false
    rec.onresult = (e) => {
      const txt = e.results[e.results.length - 1][0].transcript.toLowerCase()
      if (/(дальше|далее|следующ|келесі|әрі|next)/.test(txt)) runRef.current('next', txt)
      else if (/(назад|предыдущ|артқа|back|previous)/.test(txt)) runRef.current('prev', txt)
      else if (/(повтор|қайтала|repeat|again)/.test(txt)) runRef.current('repeat', txt)
      else if (/(таймер|timer|старт|пауз)/.test(txt)) runRef.current('timer', txt)
    }
    rec.onerror = () => { setVoiceOk(false) }
    rec.onend = () => { if (active) { try { rec.start() } catch { /* уже запущено */ } } }
    try { rec.start(); setVoiceOk(true) } catch { setVoiceOk(false) }
    return () => { active = false; try { rec.stop() } catch { /* */ } }
  }, [voiceOn, s.lang])

  const progress = ((idx + 1) / r.steps.length) * 100
  const otherRunning = Object.entries(timers).filter(([k, v]) => v.running && Number(k) !== idx)

  const ingPanel = (
    <ul className="space-y-1">
      {r.ingredients.map(([id, q]) => {
        const ing = getIng(id, r)
        if (!ing) return null
        const on = checked.includes(id)
        return (
          <li key={id}>
            <button onClick={() => setChecked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))}
              className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-cream">
              <span className={`grid size-6 shrink-0 place-items-center rounded-lg border-2 ${on ? 'border-sage bg-sage text-white' : 'border-zinc-300'}`}>
                {on && <Check className="size-4" strokeWidth={3} />}
              </span>
              <span className={`flex-1 ${on ? 'text-zinc-400 line-through' : ''}`}>{ing.emoji} {tr(ing.name, s.lang)}</span>
              <span className="font-semibold tabular-nums">{formatQty(q * servings, ing.unit, s.lang)}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-cream">
      {/* верх */}
      <div className="flex items-center gap-3 border-b border-zinc-200 bg-white px-4 py-3">
        <button onClick={onExit} className="grid size-10 place-items-center rounded-full bg-zinc-100" aria-label={t('exitCook')}><X className="size-5" /></button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{tr(r.title, s.lang)}</p>
          <p className="text-xs text-zinc-500">{t('step')} {idx + 1} {t('of')} {r.steps.length}{wake && <span className="ml-2 text-sage"><Sun className="inline size-3" /> {t('screenOn')}</span>}</p>
        </div>
        <button onClick={() => setVoiceOn((v) => !v)}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition ${voiceOn ? 'pulse-ring bg-saffron text-white' : 'bg-zinc-100 text-zinc-700'}`}>
          {voiceOn ? <Mic className="size-4" /> : <MicOff className="size-4" />} <span className="hidden sm:inline">{t('voice')}</span>
        </button>
      </div>
      <div className="h-1.5 bg-zinc-200"><motion.div className="h-full bg-sage" animate={{ width: `${progress}%` }} /></div>

      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-6 overflow-hidden p-4 sm:p-6">
        {/* ингредиенты (десктоп) */}
        <aside className="hidden w-80 shrink-0 flex-col overflow-y-auto rounded-3xl bg-white p-4 shadow-soft lg:flex">
          <div className="mb-2 flex items-center justify-between px-2">
            <h3 className="font-bold">{t('ingredients')}</h3>
            <Stepper value={servings} onChange={setServings} />
          </div>
          {ingPanel}
        </aside>

        {/* шаг */}
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          {voiceOn && (
            <div className="mb-3 rounded-2xl bg-ink p-3 text-sm text-white">
              <p className="flex items-center gap-2 font-semibold">
                <Volume2 className="size-4 text-orange-300" /> {voiceOk ? t('voiceOn') : t('voiceFallback')}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="text-xs text-zinc-400">{t('voiceSim')}:</span>
                {([['next', t('cmdNext')], ['prev', t('cmdPrev')], ['repeat', t('cmdRepeat')], ['timer', t('cmdTimer')]] as [Cmd, string][]).map(([c, label]) => (
                  <button key={c} onClick={() => run(c, label)} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold hover:bg-white/20">🎙 «{label}»</button>
                ))}
              </div>
              <AnimatePresence>
                {heard && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-2 text-xs text-green-300">{t('heard', { cmd: heard })}</motion.p>}
              </AnimatePresence>
            </div>
          )}

          <button onClick={() => setShowIngs((v) => !v)} className="mb-3 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm font-semibold shadow-soft lg:hidden">
            <span className="flex items-center gap-2"><ListChecks className="size-4 text-sage" /> {t('ingredients')} ({checked.length}/{r.ingredients.length})</span>
            <ChevronRight className={`size-4 transition ${showIngs ? 'rotate-90' : ''}`} />
          </button>
          <AnimatePresence>
            {showIngs && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mb-3 overflow-hidden rounded-2xl bg-white p-2 lg:hidden">
                <div className="flex justify-end p-2"><Stepper value={servings} onChange={setServings} /></div>
                {ingPanel}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {done ? (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="flex flex-1 flex-col items-center justify-center rounded-3xl bg-white p-8 text-center shadow-soft">
                <span className="text-7xl">🎉</span>
                <h2 className="mt-4 font-display text-4xl font-bold">{t('doneTitle')}</h2>
                <p className="mt-2 text-lg text-zinc-600">{t('doneDesc')}</p>
                <RecipeImage recipe={r} className="mt-6 h-40 w-full max-w-sm rounded-3xl" />
                <div className="mt-6 flex gap-3">
                  <button onClick={() => { setDone(false); setIdx(0) }} className="rounded-full border border-zinc-200 px-5 py-3 font-semibold"><RotateCcw className="mr-1 inline size-4" /> {t('restart')}</button>
                  <button onClick={onExit} className="rounded-full bg-sage px-6 py-3 font-semibold text-white">{t('exitCook')}</button>
                </div>
              </motion.div>
            ) : (
              <motion.div key={idx} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }}
                className="flex flex-1 flex-col rounded-3xl bg-white p-6 shadow-soft sm:p-10">
                <span className="font-display text-6xl font-bold text-saffron/25 sm:text-7xl">{String(idx + 1).padStart(2, '0')}</span>
                <p className="mt-2 text-2xl font-semibold leading-snug sm:text-4xl sm:leading-tight">{tr(step.t, s.lang)}</p>
                {step.oven && <p className="mt-4 w-fit rounded-full bg-saffron-50 px-3 py-1 text-sm font-bold text-saffron">🔥 {step.oven}°C</p>}

                {/* таймер */}
                <div className="mt-auto pt-8">
                  <div className={`flex flex-wrap items-center gap-4 rounded-3xl p-4 sm:p-5 ${timer.running ? 'bg-saffron text-white' : timer.remaining === 0 ? 'bg-sage text-white' : 'bg-cream'}`}>
                    <div className="relative grid size-20 shrink-0 place-items-center">
                      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 80 80">
                        <circle cx="40" cy="40" r="35" fill="none" strokeWidth="6" className={timer.running || timer.remaining === 0 ? 'stroke-white/25' : 'stroke-zinc-200'} />
                        <circle cx="40" cy="40" r="35" fill="none" strokeWidth="6" strokeLinecap="round"
                          className={timer.running || timer.remaining === 0 ? 'stroke-white' : 'stroke-saffron'}
                          strokeDasharray={2 * Math.PI * 35} strokeDashoffset={2 * Math.PI * 35 * (1 - timer.remaining / Math.max(1, timer.total))}
                          style={{ transition: 'stroke-dashoffset 1s linear' }} />
                      </svg>
                      <TimerIcon className="size-6" />
                    </div>
                    <div className="flex-1">
                      <p className={`text-xs font-semibold uppercase tracking-wider ${timer.running || timer.remaining === 0 ? 'text-white/80' : 'text-zinc-500'}`}>{t('timer')} · {step.min} {t('min')}</p>
                      <p className="font-display text-5xl font-bold tabular-nums">{fmt(timer.remaining)}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => toggleTimer()} className={`flex items-center gap-2 rounded-full px-5 py-3 font-semibold ${timer.running || timer.remaining === 0 ? 'bg-white text-ink' : 'bg-saffron text-white'}`}>
                        {timer.running ? <Pause className="size-5" /> : <Play className="size-5" />} {timer.running ? t('pause') : t('start')}
                      </button>
                      <button onClick={resetTimer} className={`grid size-12 place-items-center rounded-full ${timer.running || timer.remaining === 0 ? 'bg-white/20' : 'bg-white'}`} aria-label={t('reset')}>
                        <RotateCcw className="size-5" />
                      </button>
                    </div>
                  </div>
                  {otherRunning.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {otherRunning.map(([k, v]) => (
                        <button key={k} onClick={() => setIdx(Number(k))} className="rounded-full bg-saffron-50 px-3 py-1 text-xs font-bold text-saffron">
                          ⏱ {t('step')} {Number(k) + 1}: {fmt(v.remaining)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* низ */}
      {!done && (
        <div className="pb-safe border-t border-zinc-200 bg-white px-4 pt-3">
          <div className="mx-auto flex max-w-6xl gap-3 pb-1">
            <button onClick={() => go(-1)} disabled={idx === 0}
              className="flex h-16 flex-1 items-center justify-center gap-2 rounded-2xl bg-zinc-100 text-lg font-semibold disabled:opacity-40">
              <ChevronLeft className="size-6" /> {t('prev')}
            </button>
            <button onClick={() => go(1)}
              className="flex h-16 flex-[2] items-center justify-center gap-2 rounded-2xl bg-sage text-lg font-semibold text-white shadow-soft active:scale-[0.99]">
              {last ? <>{t('finish')} <Check className="size-6" /></> : <>{t('next')} <ChevronRight className="size-6" /></>}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
