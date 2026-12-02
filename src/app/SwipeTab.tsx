import { useState } from 'react'
import { ArrowRight, ChefHat, RotateCcw, Sparkles, Upload } from 'lucide-react'
import { useStore } from '../store'
import { Chip, RecipeImage, useToast } from '../components/ui'
import { SwipeDeck } from '../components/RecipeCard'
import { DAYS } from '../i18n'
import { findFreeSlot, formatTenge, passFilters, planCost, planCount, tr } from '../lib/logic'
import type { Filters } from '../lib/logic'
import { ImportModal } from './ImportModal'

export function SwipeTab({ onCook, goPlan }: { onCook: (id: string) => void; goPlan: () => void }) {
  const { s, set, t, recipes, byId, coef, addToPlan } = useStore()
  const toast = useToast()
  const [importOpen, setImportOpen] = useState(false)

  const filtered = recipes.filter((r) => passFilters(r, s.filters, coef))
  const deck = filtered.filter((r) => !s.seen.includes(r.id))
  const toggle = (k: keyof Filters) => set((p) => ({ filters: { ...p.filters, [k]: !p.filters[k] } }))

  const filterChips: [keyof Filters, string][] = [
    ['halal', `☪ ${t('fHalal')}`], ['noPork', `🚫🐖 ${t('fNoPork')}`], ['lactose', `🥛 ${t('fLactose')}`],
    ['pp', `🥗 ${t('fPP')}`], ['budget', `₸ ${t('fBudget')}`], ['national', `🇰🇿 ${t('fNational')}`],
  ]

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('swipeTitle')}</h1>
          <p className="mt-1 text-zinc-500">{t('swipeSub')}</p>
        </div>
        <button onClick={() => setImportOpen(true)} className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-zinc-700">
          <Upload className="size-4" /> {t('importRecipe')}
        </button>
      </div>

      <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {filterChips.map(([k, label]) => <Chip key={k} active={s.filters[k]} onClick={() => toggle(k)}>{label}</Chip>)}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <SwipeDeck recipes={deck}
          empty={
            <div className="flex h-full flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-zinc-200 bg-white p-8 text-center">
              <span className="text-5xl">🍽️</span>
              <h3 className="mt-4 text-xl font-bold">{filtered.length ? t('deckEmpty') : t('nothingFound')}</h3>
              {filtered.length > 0 && <p className="mt-1 text-sm text-zinc-500">{t('deckEmptyDesc')}</p>}
              <div className="mt-6 flex flex-col gap-2">
                <button onClick={() => set((p) => ({ seen: p.seen.filter((id) => !filtered.some((r) => r.id === id)) }))}
                  className="flex items-center justify-center gap-2 rounded-full bg-sage px-5 py-3 font-semibold text-white">
                  <RotateCcw className="size-4" /> {t('restart')}
                </button>
                <button onClick={goPlan} className="flex items-center justify-center gap-2 rounded-full border border-zinc-200 px-5 py-3 font-semibold">
                  {t('planTitle')} <ArrowRight className="size-4" />
                </button>
              </div>
            </div>
          }
          onSwipe={(r, dir, servings) => {
            set((p) => ({ seen: [...p.seen, r.id] }))
            if (dir !== 'right') return
            const slot = findFreeSlot(s.plan, r)
            if (!slot) return toast(t('planFull'), 'info')
            addToPlan(r.id, slot.day, slot.meal, servings)
            toast(t('addedTo', { dish: tr(r.title, s.lang), day: DAYS[s.lang][slot.day], meal: t(slot.meal) }))
          }} />

        <aside className="space-y-4">
          <div className="rounded-3xl bg-ink p-5 text-white">
            <p className="text-sm text-zinc-400">{t('planTitle')}</p>
            <div className="mt-1 flex items-end justify-between">
              <span className="font-display text-4xl font-bold">{planCount(s.plan)}<span className="text-lg text-zinc-500"> / 21</span></span>
              <span className="text-right text-sm"><span className="block text-zinc-400">{t('weekCost')}</span><b className="text-lg">{formatTenge(planCost(s.plan, byId, coef))}</b></span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-sage transition-all" style={{ width: `${(planCount(s.plan) / 21) * 100}%` }} />
            </div>
            <button onClick={goPlan} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white/10 py-2.5 text-sm font-semibold hover:bg-white/20">
              {t('planTitle')} <ArrowRight className="size-4" />
            </button>
          </div>

          <div className="rounded-3xl border border-orange-100 bg-gradient-to-br from-saffron-50 to-white p-5">
            <Sparkles className="size-5 text-saffron" />
            <h3 className="mt-2 font-bold">{t('importTitle')}</h3>
            <p className="mt-1 text-sm text-zinc-600">{t('importDesc')}</p>
            <button onClick={() => setImportOpen(true)} className="mt-3 text-sm font-semibold text-saffron hover:underline">{t('importRecipe')} →</button>
          </div>

          <div className="rounded-3xl border border-zinc-100 bg-white p-4">
            <p className="px-1 text-sm font-semibold text-zinc-500">{t('allRecipes')}</p>
            <ul className="mt-2 max-h-80 space-y-1 overflow-y-auto">
              {filtered.map((r) => (
                <li key={r.id} className="flex items-center gap-3 rounded-2xl p-1.5 hover:bg-cream">
                  <RecipeImage recipe={r} className="size-11 shrink-0 rounded-xl" />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{tr(r.title, s.lang)}</span>
                  <button onClick={() => onCook(r.id)} className="rounded-full p-2 text-sage hover:bg-sage-50" aria-label={t('cookNow')} title={t('cookNow')}>
                    <ChefHat className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <ImportModal open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  )
}
