import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { Check, Clock, Flame, Heart, Leaf, Wallet, X } from 'lucide-react'
import type { Recipe } from '../data/recipes'
import { recipeTime } from '../data/recipes'
import { formatQty, formatTenge, getIng, recipeCost, tr } from '../lib/logic'
import { useStore } from '../store'
import { RecipeImage, Stepper } from './ui'

export type SwipeDir = 'left' | 'right'

export function RecipeBadges({ r }: { r: Recipe }) {
  const { t } = useStore()
  return (
    <div className="flex flex-wrap gap-1.5">
      {r.halal && <span className="rounded-full bg-sage px-2.5 py-0.5 text-xs font-semibold text-white">☪ {t('halal')}</span>}
      {r.pork && <span className="rounded-full bg-rose-500 px-2.5 py-0.5 text-xs font-semibold text-white">🐖 pork</span>}
      {r.national && <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-ink">🇰🇿 {t('fNational')}</span>}
      {r.pp && <span className="rounded-full bg-lime-300 px-2.5 py-0.5 text-xs font-semibold text-ink"><Leaf className="mr-0.5 inline size-3" />{t('fPP')}</span>}
      {r.custom && <span className="rounded-full bg-saffron px-2.5 py-0.5 text-xs font-semibold text-white">{r.source}</span>}
    </div>
  )
}

export function RecipeStats({ r, servings }: { r: Recipe; servings: number }) {
  const { t, coef } = useStore()
  return (
    <div className="grid grid-cols-3 gap-2 text-center">
      <div className="rounded-2xl bg-saffron-50 px-2 py-2">
        <Clock className="mx-auto size-4 text-saffron" />
        <div className="mt-0.5 text-sm font-bold">{recipeTime(r)} {t('min')}</div>
      </div>
      <div className="rounded-2xl bg-zinc-50 px-2 py-2">
        <Flame className="mx-auto size-4 text-saffron" />
        <div className="mt-0.5 text-sm font-bold">{r.kcal} {t('kcal')}</div>
      </div>
      <div className="rounded-2xl bg-sage-50 px-2 py-2">
        <Wallet className="mx-auto size-4 text-sage" />
        <div className="mt-0.5 text-sm font-bold">{formatTenge(recipeCost(r, servings, coef))}</div>
      </div>
    </div>
  )
}

export function IngredientList({ r, servings, limit }: { r: Recipe; servings: number; limit?: number }) {
  const { s } = useStore()
  const list = limit ? r.ingredients.slice(0, limit) : r.ingredients
  return (
    <ul className="divide-y divide-zinc-100 text-sm">
      {list.map(([id, q]) => {
        const ing = getIng(id, r)
        if (!ing) return null
        return (
          <li key={id} className="flex items-center justify-between py-1.5">
            <span className="text-zinc-700">{ing.emoji} {tr(ing.name, s.lang)}</span>
            <span className="font-semibold tabular-nums text-ink">{formatQty(q * servings, ing.unit, s.lang)}</span>
          </li>
        )
      })}
      {limit && r.ingredients.length > limit && (
        <li className="py-1.5 text-xs text-zinc-400">+ {r.ingredients.length - limit}…</li>
      )}
    </ul>
  )
}

interface CardProps {
  recipe: Recipe
  servings: number
  onServings: (n: number) => void
  onSwipe: (dir: SwipeDir) => void
  forced: SwipeDir | null
  isTop: boolean
  depth: number
  compact?: boolean
}

function SwipeCard({ recipe: r, servings, onServings, onSwipe, forced, isTop, depth, compact }: CardProps) {
  const { s, t } = useStore()
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-300, 300], [-14, 14])
  const likeOpacity = useTransform(x, [30, 140], [0, 1])
  const nopeOpacity = useTransform(x, [-140, -30], [1, 0])

  const fly = (dir: SwipeDir) => {
    animate(x, dir === 'right' ? 640 : -640, { duration: 0.32, ease: 'easeIn' }).then(() => onSwipe(dir))
  }

  useEffect(() => {
    if (forced && isTop) fly(forced)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forced, isTop])

  return (
    <motion.div
      className="absolute inset-0 touch-pan-y select-none"
      style={{ x, rotate, zIndex: 10 - depth }}
      initial={false}
      animate={{ scale: 1 - depth * 0.05, y: depth * 14, opacity: depth > 2 ? 0 : 1 }}
      transition={{ type: 'spring', damping: 24, stiffness: 260 }}
      drag={isTop ? 'x' : false}
      dragSnapToOrigin
      dragElastic={0.9}
      onDragEnd={(_, info) => {
        if (info.offset.x > 110 || info.velocity.x > 600) fly('right')
        else if (info.offset.x < -110 || info.velocity.x < -600) fly('left')
      }}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-[28px] border border-zinc-100 bg-white shadow-lift">
        <div className={`relative shrink-0 ${compact ? 'h-44' : 'h-52 sm:h-56'}`}>
          <RecipeImage recipe={r} className="size-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute left-3 top-3"><RecipeBadges r={r} /></div>
          <div className="absolute inset-x-4 bottom-3 text-white">
            <h3 className="font-display text-2xl font-bold leading-tight drop-shadow">{tr(r.title, s.lang)}</h3>
            <p className="mt-0.5 line-clamp-1 text-sm text-white/85">{tr(r.subtitle, s.lang)}</p>
          </div>
          {isTop && (
            <>
              <motion.div style={{ opacity: likeOpacity }} className="absolute right-4 top-14 rotate-12 rounded-xl border-4 border-green-400 px-3 py-1 text-lg font-extrabold uppercase text-green-400">
                {t('addToPlan')}
              </motion.div>
              <motion.div style={{ opacity: nopeOpacity }} className="absolute left-4 top-14 -rotate-12 rounded-xl border-4 border-rose-400 px-3 py-1 text-lg font-extrabold uppercase text-rose-400">
                {t('skip')}
              </motion.div>
            </>
          )}
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
          <RecipeStats r={r} servings={servings} />
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-600">{t('servings')}</span>
            <div onPointerDownCapture={(e) => e.stopPropagation()}>
              <Stepper value={servings} onChange={onServings} />
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar" onPointerDownCapture={(e) => e.stopPropagation()}>
            <IngredientList r={r} servings={servings} limit={compact ? 4 : undefined} />
          </div>
        </div>
      </div>
    </motion.div>
  )
}

interface DeckProps {
  recipes: Recipe[]
  onSwipe: (r: Recipe, dir: SwipeDir, servings: number) => void
  compact?: boolean
  empty?: ReactNode
  height?: string
}

export function SwipeDeck({ recipes, onSwipe, compact, empty, height = 'h-[560px]' }: DeckProps) {
  const { s, t } = useStore()
  const [servings, setServings] = useState(s.servings)
  // принудительный свайп привязан к id карточки, чтобы не «перетекать» на следующую
  const [forcedState, setForcedState] = useState<{ id: string; dir: SwipeDir } | null>(null)
  const visible = recipes.slice(0, 3)
  const top = visible[0]
  const forced = forcedState && top && forcedState.id === top.id ? forcedState.dir : null
  const setForced = (dir: SwipeDir) => top && setForcedState({ id: top.id, dir })

  return (
    <div className="flex flex-col items-center gap-5">
      <div className={`relative w-full max-w-sm ${height}`}>
        {visible.length === 0 && empty}
        {visible.map((r, i) => (
          <SwipeCard key={r.id} recipe={r} depth={i} isTop={i === 0} compact={compact}
            servings={servings} onServings={setServings}
            forced={i === 0 ? forced : null}
            onSwipe={(dir) => { setForcedState(null); onSwipe(r, dir, servings) }} />
        )).reverse()}
      </div>
      {top && (
        <div className="flex items-center gap-4">
          <button onClick={() => setForced('left')} disabled={!!forced}
            className="group flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-700 shadow-soft transition hover:border-rose-300 hover:text-rose-500 active:scale-95">
            <X className="size-5" /> {t('skip')}
          </button>
          <button onClick={() => setForced('right')} disabled={!!forced}
            className="flex items-center gap-2 rounded-full bg-sage px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-sage-700 active:scale-95">
            {compact ? <Heart className="size-5" /> : <Check className="size-5" />} {compact ? t('toMenu') : t('addToPlan')}
          </button>
        </div>
      )}
    </div>
  )
}
