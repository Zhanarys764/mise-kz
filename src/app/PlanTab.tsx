import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChefHat, Move, Plus, Sparkles, Trash2, Wand2, X } from 'lucide-react'
import type { Meal } from '../data/recipes'
import { recipeTime } from '../data/recipes'
import { useStore } from '../store'
import { Chip, Modal, RecipeImage, Stepper, useToast } from '../components/ui'
import { DAYS, DAYS_LONG } from '../i18n'
import { MEALS, emptyPlan, formatTenge, generatePlan, planCost, planCount, recipeCost, tr } from '../lib/logic'

const BUDGETS = [15000, 25000, 40000, 60000]
const MEAL_ICON: Record<Meal, string> = { breakfast: '🌅', lunch: '☀️', dinner: '🌙' }

type Pos = { day: number; meal: Meal }

export function PlanTab({ onCook, goSwipe }: { onCook: (id: string) => void; goSwipe: () => void }) {
  const { s, set, t, recipes, byId, coef, addToPlan } = useStore()
  const toast = useToast()
  const [budget, setBudget] = useState(25000)
  const [genMeals, setGenMeals] = useState<Meal[]>(['breakfast', 'dinner'])
  const [moving, setMoving] = useState<Pos | null>(null)
  const [picker, setPicker] = useState<Pos | null>(null)
  const [dragOver, setDragOver] = useState<string | null>(null)

  const total = planCost(s.plan, byId, coef)
  const count = planCount(s.plan)
  const over = total - budget

  const swap = (a: Pos, b: Pos) => {
    if (a.day === b.day && a.meal === b.meal) return
    set((p) => {
      const plan = p.plan.map((d) => ({ ...d }))
      const A = plan[a.day][a.meal]
      const B = plan[b.day][b.meal]
      if (B) plan[a.day][a.meal] = B
      else delete plan[a.day][a.meal]
      if (A) plan[b.day][b.meal] = A
      else delete plan[b.day][b.meal]
      return { plan }
    })
    toast(t('moved'))
  }

  const remove = (pos: Pos) => {
    set((p) => {
      const plan = p.plan.map((d) => ({ ...d }))
      delete plan[pos.day][pos.meal]
      return { plan }
    })
    toast(t('removed'), 'info')
  }

  const setServings = (pos: Pos, n: number) => {
    set((p) => {
      const plan = p.plan.map((d) => ({ ...d }))
      const slot = plan[pos.day][pos.meal]
      if (slot) plan[pos.day][pos.meal] = { ...slot, servings: n }
      return { plan }
    })
  }

  const generate = () => {
    const meals = genMeals.length ? genMeals : (['dinner'] as Meal[])
    const plan = generatePlan({ recipes, budget, servings: s.servings, meals, filters: s.filters, coef })
    set({ plan, checked: [] })
    toast(t('generated', { sum: formatTenge(planCost(plan, byId, coef)) }))
  }

  const toggleMeal = (m: Meal) => setGenMeals((x) => (x.includes(m) ? x.filter((y) => y !== m) : MEALS.filter((y) => y === m || x.includes(y))))

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('planTitle')}</h1>
          <p className="mt-1 max-w-xl text-zinc-500">{t('planSub')}</p>
        </div>
        {count > 0 && (
          <button onClick={() => { set({ plan: emptyPlan(), checked: [] }); toast(t('cleared'), 'info') }}
            className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-600 hover:border-rose-300 hover:text-rose-500">
            <Trash2 className="size-4" /> {t('clearPlan')}
          </button>
        )}
      </div>

      {/* генератор */}
      <div className="mt-5 grid gap-4 rounded-3xl border border-zinc-100 bg-white p-4 shadow-soft sm:p-5 lg:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-full text-xs font-semibold uppercase tracking-wider text-zinc-400 sm:w-auto sm:pr-2">{t('budget')}</span>
            {BUDGETS.map((b) => <Chip key={b} active={budget === b} onClick={() => setBudget(b)}>≤ {formatTenge(b)}</Chip>)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {MEALS.map((m) => <Chip key={m} active={genMeals.includes(m)} onClick={() => toggleMeal(m)}>{MEAL_ICON[m]} {t(m)}</Chip>)}
            <span className="ml-auto flex items-center gap-2 text-sm font-semibold text-zinc-600">
              {t('family')} <Stepper value={s.servings} onChange={(n) => set({ servings: n })} />
            </span>
          </div>
        </div>
        <button onClick={generate} className="flex items-center justify-center gap-2 rounded-2xl bg-sage px-6 py-4 font-semibold text-white shadow-soft transition hover:bg-sage-700 active:scale-[0.98]">
          <Wand2 className="size-5" /> {t('generate')}
        </button>
      </div>

      {/* итоги */}
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-ink px-5 py-3 text-sm text-white">
        <span>{t('dishes')}: <b>{count}</b> / 21</span>
        <span>{t('weekCost')}: <b className="text-base">{formatTenge(total)}</b></span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${over > 0 ? 'bg-saffron' : 'bg-sage'}`}>
          {over > 0 ? t('overBudget', { sum: formatTenge(over) }) : `✓ ${t('withinBudget')} (${formatTenge(budget)})`}
        </span>
      </div>

      <AnimatePresence>
        {moving && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="sticky top-16 z-30 mt-3 flex items-center justify-between rounded-2xl bg-saffron px-4 py-3 text-sm font-semibold text-white shadow-lift md:top-4">
            <span><Move className="mr-2 inline size-4" />{t('moveHint')}</span>
            <button onClick={() => setMoving(null)} className="rounded-full bg-white/20 px-3 py-1">{t('cancel')}</button>
          </motion.div>
        )}
      </AnimatePresence>

      {count === 0 && (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-zinc-200 bg-white/60 p-6 text-center sm:flex-row sm:text-left">
          <Sparkles className="size-8 text-saffron" />
          <p className="flex-1 text-sm text-zinc-600">{t('shopEmptyDesc')}</p>
          <button onClick={goSwipe} className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white">{t('goSwipe')}</button>
        </div>
      )}

      {/* сетка недели */}
      <div className="mt-5 grid gap-3 lg:grid-cols-7">
        {s.plan.map((day, d) => (
          <div key={d} className="rounded-3xl border border-zinc-100 bg-white p-3 lg:p-2">
            <div className="mb-2 flex items-baseline justify-between px-1">
              <span className="font-bold"><span className="lg:hidden">{DAYS_LONG[s.lang][d]}</span><span className="hidden lg:inline">{DAYS[s.lang][d]}</span></span>
              <span className="text-xs text-zinc-400">{formatTenge(MEALS.reduce((sum, m) => { const sl = day[m]; const r = sl && byId[sl.recipeId]; return sum + (sl && r ? recipeCost(r, sl.servings, coef) : 0) }, 0))}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
              {MEALS.map((m) => {
                const slot = day[m]
                const r = slot && byId[slot.recipeId]
                const key = `${d}-${m}`
                const isTarget = moving && !(moving.day === d && moving.meal === m)
                const handleClick = () => {
                  if (moving) { swap(moving, { day: d, meal: m }); setMoving(null) }
                }
                return (
                  <div key={m}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(key) }}
                    onDragLeave={() => setDragOver((k) => (k === key ? null : k))}
                    onDrop={(e) => {
                      e.preventDefault(); setDragOver(null)
                      try { swap(JSON.parse(e.dataTransfer.getData('text/plain')) as Pos, { day: d, meal: m }) } catch { /* игнор */ }
                    }}
                    onClick={handleClick}
                    className={`relative min-h-[118px] rounded-2xl transition ${dragOver === key ? 'ring-2 ring-sage ring-offset-2' : ''} ${isTarget ? 'cursor-pointer ring-2 ring-saffron/60' : ''}`}>
                    <span className="absolute left-2 top-1.5 z-10 rounded-full bg-white/90 px-1.5 text-[10px] font-semibold text-zinc-500">{MEAL_ICON[m]} {t(m)}</span>
                    {slot && r ? (
                      <div draggable={!moving}
                        onDragStart={(e) => e.dataTransfer.setData('text/plain', JSON.stringify({ day: d, meal: m }))}
                        className={`group flex h-full cursor-grab flex-col overflow-hidden rounded-2xl bg-cream active:cursor-grabbing ${moving?.day === d && moving.meal === m ? 'opacity-50' : ''}`}>
                        <RecipeImage recipe={r} className="h-16 w-full" />
                        <div className="flex flex-1 flex-col gap-1 p-2">
                          <p className="line-clamp-2 text-xs font-semibold leading-tight">{tr(r.title, s.lang)}</p>
                          <p className="text-[10px] text-zinc-500">{recipeTime(r)} {t('min')} · {formatTenge(recipeCost(r, slot.servings, coef))}</p>
                          <div className="mt-auto flex items-center justify-between gap-1" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center rounded-full bg-white text-xs">
                              <button className="px-1.5 py-0.5 font-bold disabled:opacity-30" disabled={slot.servings <= 1} onClick={() => setServings({ day: d, meal: m }, slot.servings - 1)}>−</button>
                              <span className="tabular-nums">{slot.servings}</span>
                              <button className="px-1.5 py-0.5 font-bold disabled:opacity-30" disabled={slot.servings >= 8} onClick={() => setServings({ day: d, meal: m }, slot.servings + 1)}>+</button>
                            </div>
                            <div className="flex">
                              <button onClick={() => onCook(r.id)} className="rounded-full p-1 text-sage hover:bg-white" aria-label={t('cookNow')}><ChefHat className="size-3.5" /></button>
                              <button onClick={() => setMoving({ day: d, meal: m })} className="rounded-full p-1 text-zinc-500 hover:bg-white" aria-label="move"><Move className="size-3.5" /></button>
                              <button onClick={() => remove({ day: d, meal: m })} className="rounded-full p-1 text-zinc-400 hover:bg-white hover:text-rose-500" aria-label="remove"><X className="size-3.5" /></button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button onClick={(e) => { if (moving) return; e.stopPropagation(); setPicker({ day: d, meal: m }) }}
                        className="flex size-full min-h-[118px] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-zinc-200 text-xs font-medium text-zinc-400 transition hover:border-sage hover:text-sage">
                        <Plus className="size-4" /> {t('addDish')}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!picker} onClose={() => setPicker(null)} wide>
        {picker && (
          <>
            <h2 className="text-xl font-bold">{t('pickDish')}</h2>
            <p className="text-sm text-zinc-500">{DAYS_LONG[s.lang][picker.day]} · {MEAL_ICON[picker.meal]} {t(picker.meal)}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {[...recipes].sort((a, b) => Number(b.meals.includes(picker.meal)) - Number(a.meals.includes(picker.meal))).map((r) => (
                <button key={r.id} onClick={() => {
                  addToPlan(r.id, picker.day, picker.meal)
                  toast(t('addedTo', { dish: tr(r.title, s.lang), day: DAYS[s.lang][picker.day], meal: t(picker.meal) }))
                  setPicker(null)
                }} className="flex items-center gap-3 rounded-2xl border border-zinc-100 p-2 text-left transition hover:border-sage hover:bg-sage-50">
                  <RecipeImage recipe={r} className="size-14 shrink-0 rounded-xl" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{tr(r.title, s.lang)}</span>
                    <span className="text-xs text-zinc-500">{recipeTime(r)} {t('min')} · {formatTenge(recipeCost(r, s.servings, coef))}{r.halal ? ' · ☪' : ''}</span>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
