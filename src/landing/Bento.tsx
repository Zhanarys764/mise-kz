import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, CalendarClock, CheckCircle2, Clapperboard, Flame, Mic, ShieldCheck, Wallet } from 'lucide-react'
import { RECIPES } from '../data/recipes'
import { useStore } from '../store'
import { Stepper } from '../components/ui'
import { CITY_COEF, backwardsTimeline, formatTenge, recipeCost, toHHMM, tr } from '../lib/logic'
import type { City } from '../lib/logic'

const PICKABLE = ['plov', 'samsa', 'ppbowl', 'shurpa', 'manty', 'beshbarmak']
const COLORS: Record<string, string> = {
  plov: 'bg-amber-500', samsa: 'bg-saffron', ppbowl: 'bg-sage', shurpa: 'bg-sky-500', manty: 'bg-violet-500', beshbarmak: 'bg-rose-500',
}

export function Bento() {
  const { s, t } = useStore()
  const [serve, setServe] = useState('19:30')
  const [picked, setPicked] = useState<string[]>(['plov', 'samsa', 'ppbowl'])
  const [city, setCity] = useState<City>('almaty')
  const [people, setPeople] = useState(4)

  const dishes = RECIPES.filter((r) => picked.includes(r.id))
  const { events, conflicts, earliest } = useMemo(() => backwardsTimeline(dishes, serve), [dishes, serve])
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  const dinnerPool = RECIPES.filter((r) => r.meals.includes('dinner') && r.halal)
  const weekCost = Math.round(
    (dinnerPool.reduce((sum, r) => sum + recipeCost(r, people, CITY_COEF[city]), 0) / dinnerPool.length) * 7 / 10,
  ) * 10
  const perPerson = Math.round(weekCost / 7 / people / 10) * 10

  const span = Math.max(1, (events.at(-1)?.end ?? earliest + 1) - earliest)

  return (
    <section id="features" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-2xl">
          <h2 className="font-display text-3xl font-bold sm:text-5xl">{t('bentoTitle')}</h2>
          <p className="mt-4 text-lg text-zinc-600">{t('bentoSub')}</p>
        </motion.div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {/* Обратный таймлайн */}
          <div className="rounded-3xl border border-zinc-100 bg-white p-6 shadow-soft md:col-span-2 md:row-span-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-md">
                <span className="grid size-11 place-items-center rounded-2xl bg-saffron-50 text-saffron"><CalendarClock className="size-5" /></span>
                <h3 className="mt-4 text-xl font-bold">{t('backTitle')}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{t('backDesc')}</p>
              </div>
              <label className="flex flex-col gap-1 rounded-2xl bg-cream p-3 text-xs font-semibold text-zinc-500">
                {t('guestsAt')}
                <input type="time" value={serve} onChange={(e) => setServe(e.target.value || '19:30')}
                  className="bg-transparent font-display text-3xl font-bold text-ink outline-none" />
              </label>
            </div>

            <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-zinc-400">{t('selectDishes')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PICKABLE.map((id) => {
                const r = RECIPES.find((x) => x.id === id)!
                const on = picked.includes(id)
                return (
                  <button key={id} onClick={() => toggle(id)} aria-pressed={on}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition ${on ? 'border-ink bg-ink text-white' : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'}`}>
                    <span className={`size-2 rounded-full ${COLORS[id]}`} /> {tr(r.title, s.lang).split(' ').slice(0, 2).join(' ')}
                    {r.steps.some((st) => st.oven) && <Flame className="size-3.5 text-orange-400" />}
                  </button>
                )
              })}
            </div>

            {/* Гант-полоса */}
            {dishes.length > 0 && (
              <div className="mt-5 space-y-2">
                {dishes.map((r) => {
                  const evs = events.filter((e) => e.recipe.id === r.id)
                  return (
                    <div key={r.id} className="relative h-6 rounded-full bg-zinc-100">
                      {evs.map((e) => (
                        <div key={e.index} title={tr(e.step.t, s.lang)}
                          className={`absolute top-0 h-6 border-r-2 border-white ${COLORS[r.id] ?? 'bg-zinc-400'} ${e.step.oven ? 'bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(255,255,255,.35)_4px,rgba(255,255,255,.35)_8px)]' : 'opacity-80'} first:rounded-l-full last:rounded-r-full`}
                          style={{ left: `${((e.start - earliest) / span) * 100}%`, width: `${(e.step.min / span) * 100}%` }} />
                      ))}
                    </div>
                  )
                })}
                <div className="flex justify-between text-xs font-semibold text-zinc-400">
                  <span>{t('startAt')} {toHHMM(earliest)}</span>
                  <span className="text-sage">{t('serveAt')} {serve}</span>
                </div>
              </div>
            )}

            <ol className="mt-5 max-h-64 space-y-1.5 overflow-y-auto pr-1 text-sm">
              {events.map((e, i) => (
                <li key={i} className="flex gap-3 rounded-xl px-2 py-1.5 hover:bg-cream">
                  <span className="w-12 shrink-0 font-bold tabular-nums text-ink">{toHHMM(e.start)}</span>
                  <span className={`mt-1.5 size-2 shrink-0 rounded-full ${COLORS[e.recipe.id] ?? 'bg-zinc-400'}`} />
                  <span className="text-zinc-600">
                    <b className="font-semibold text-ink">{tr(e.recipe.title, s.lang).split(' ')[0]}:</b> {tr(e.step.t, s.lang)}
                    {e.step.oven && <span className="ml-1 rounded bg-saffron-100 px-1.5 text-xs font-bold text-saffron">{e.step.oven}°C</span>}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Конфликты техники */}
          <div className={`rounded-3xl p-6 shadow-soft transition ${conflicts.length ? 'bg-saffron text-white' : 'bg-sage text-white'}`}>
            <span className="grid size-11 place-items-center rounded-2xl bg-white/20">
              {conflicts.length ? <AlertTriangle className="size-5" /> : <CheckCircle2 className="size-5" />}
            </span>
            <h3 className="mt-4 text-xl font-bold">{t('conflictTitle')}</h3>
            <p className="mt-1.5 text-sm text-white/85">{t('conflictDesc')}</p>
            <div className="mt-4 rounded-2xl bg-white/15 p-3 text-sm font-semibold">
              {conflicts.length
                ? conflicts.slice(0, 2).map((c, i) => (
                  <p key={i}>⚠️ {t('conflictWarn', {
                    a: tr(c.a.recipe.title, s.lang).split(' ')[0], ta: c.a.step.oven!,
                    b: tr(c.b.recipe.title, s.lang).split(' ')[0], tb: c.b.step.oven!, time: toHHMM(c.at),
                  })}</p>
                ))
                : <p>✓ {t('conflictOk')}</p>}
            </div>
          </div>

          {/* Бюджет */}
          <div className="rounded-3xl border border-zinc-100 bg-white p-6 shadow-soft">
            <span className="grid size-11 place-items-center rounded-2xl bg-sage-50 text-sage"><Wallet className="size-5" /></span>
            <h3 className="mt-4 text-xl font-bold">{t('budgetTitle')}</h3>
            <p className="mt-1.5 text-sm text-zinc-600">{t('budgetDesc')}</p>
            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="flex rounded-full bg-zinc-100 p-1 text-xs font-semibold">
                {(['almaty', 'astana'] as City[]).map((c) => (
                  <button key={c} onClick={() => setCity(c)} className={`rounded-full px-3 py-1.5 ${city === c ? 'bg-white shadow-soft' : 'text-zinc-500'}`}>{t(c)}</button>
                ))}
              </div>
              <Stepper value={people} onChange={setPeople} max={10} />
            </div>
            <div className="mt-4 rounded-2xl bg-cream p-4">
              <div className="text-xs font-semibold text-zinc-500">{t('dinnersWeek')} · {people} {t('people').toLowerCase()}</div>
              <div className="font-display text-3xl font-bold text-ink">≈ {formatTenge(weekCost)}</div>
              <div className="text-xs text-zinc-500">{formatTenge(perPerson)} {t('perPerson')}</div>
            </div>
          </div>

          {/* малые плитки */}
          {[
            { icon: Mic, title: t('voiceTitle'), desc: t('voiceDesc'), cls: 'bg-ink text-white', ic: 'bg-white/10 text-orange-300' },
            { icon: ShieldCheck, title: t('halalTitle'), desc: t('halalDesc'), cls: 'bg-white border border-zinc-100', ic: 'bg-sage-50 text-sage' },
            { icon: Clapperboard, title: t('importTitle'), desc: t('importDesc'), cls: 'bg-gradient-to-br from-saffron-100 to-white border border-orange-100', ic: 'bg-white text-saffron' },
          ].map((x) => (
            <div key={x.title} className={`rounded-3xl p-6 shadow-soft ${x.cls}`}>
              <span className={`grid size-11 place-items-center rounded-2xl ${x.ic}`}><x.icon className="size-5" /></span>
              <h3 className="mt-4 text-lg font-bold">{x.title}</h3>
              <p className="mt-1.5 text-sm opacity-75">{x.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
