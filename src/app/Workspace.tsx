import { useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, CalendarDays, ChefHat, Layers, ShoppingCart } from 'lucide-react'
import { useStore } from '../store'
import { LangSwitch, Logo } from '../components/ui'
import { buildShopping, planCount } from '../lib/logic'
import { SwipeTab } from './SwipeTab'
import { PlanTab } from './PlanTab'
import { ShoppingTab } from './ShoppingTab'
import { CookTab } from './CookMode'

export type Tab = 'swipe' | 'plan' | 'shop' | 'cook'

interface Props {
  tab: Tab
  setTab: (t: Tab) => void
  cookId: string | null
  setCookId: (id: string | null) => void
  onExit: () => void
}

export function Workspace({ tab, setTab, cookId, setCookId, onExit }: Props) {
  const { s, t, byId, coef } = useStore()
  const nPlan = planCount(s.plan)
  const nShop = useMemo(() => {
    const items = buildShopping(s.plan, byId, s.lang, coef)
    return items.filter((i) => !s.checked.includes(i.key)).length
  }, [s.plan, s.checked, byId, s.lang, coef])

  const tabs: { id: Tab; label: string; icon: typeof Layers; badge?: number }[] = [
    { id: 'swipe', label: t('tabSwipe'), icon: Layers },
    { id: 'plan', label: t('tabPlan'), icon: CalendarDays, badge: nPlan },
    { id: 'shop', label: t('tabShop'), icon: ShoppingCart, badge: nShop },
    { id: 'cook', label: t('tabCook'), icon: ChefHat },
  ]

  const openCook = (id: string) => {
    setCookId(id)
    setTab('cook')
  }

  return (
    <div className="min-h-screen bg-cream md:flex">
      {/* боковая панель (десктоп) */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-zinc-200/70 bg-white/70 p-5 backdrop-blur md:flex">
        <Logo onClick={onExit} />
        <nav className="mt-8 flex flex-col gap-1">
          {tabs.map((x) => (
            <button key={x.id} onClick={() => setTab(x.id)}
              className={`relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${tab === x.id ? 'text-white' : 'text-zinc-600 hover:bg-zinc-100'}`}>
              {tab === x.id && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-2xl bg-ink" transition={{ type: 'spring', damping: 28, stiffness: 320 }} />}
              <x.icon className="relative size-5" />
              <span className="relative flex-1 text-left">{x.label}</span>
              {!!x.badge && <span className={`relative rounded-full px-2 py-0.5 text-xs ${tab === x.id ? 'bg-white/20' : 'bg-saffron text-white'}`}>{x.badge}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <LangSwitch />
          <button onClick={onExit} className="flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-ink">
            <ArrowLeft className="size-4" /> {t('toSite')}
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* шапка (мобайл) */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-zinc-200/70 bg-cream/85 px-4 backdrop-blur-xl md:hidden">
          <button onClick={onExit} className="flex items-center gap-1 text-sm font-medium text-zinc-500" aria-label={t('toSite')}>
            <ArrowLeft className="size-4" />
          </button>
          <Logo onClick={onExit} />
          <LangSwitch />
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-5 sm:px-6 md:pb-10 md:pt-8">
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
              {tab === 'swipe' && <SwipeTab onCook={openCook} goPlan={() => setTab('plan')} />}
              {tab === 'plan' && <PlanTab onCook={openCook} goSwipe={() => setTab('swipe')} />}
              {tab === 'shop' && <ShoppingTab goSwipe={() => setTab('swipe')} />}
              {tab === 'cook' && <CookTab cookId={cookId} setCookId={setCookId} />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* нижняя навигация (мобайл) */}
        <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/90 backdrop-blur-xl md:hidden">
          <div className="mx-auto grid max-w-md grid-cols-4">
            {tabs.map((x) => (
              <button key={x.id} onClick={() => setTab(x.id)} className={`relative flex flex-col items-center gap-0.5 pt-2.5 text-[11px] font-semibold ${tab === x.id ? 'text-sage' : 'text-zinc-500'}`}>
                <span className="relative">
                  <x.icon className="size-6" />
                  {!!x.badge && <span className="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-saffron px-1 text-center text-[10px] leading-4 text-white">{x.badge}</span>}
                </span>
                {x.label}
                {tab === x.id && <motion.span layoutId="bottom-dot" className="absolute top-0 h-0.5 w-10 rounded-full bg-sage" />}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  )
}
