import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { RECIPES } from './data/recipes'
import type { Lang, Meal, Recipe } from './data/recipes'
import { DICTS, format } from './i18n'
import type { DictKey } from './i18n'
import { CITY_COEF, STORES, emptyPlan } from './lib/logic'
import type { City, Filters, Plan, StoreId } from './lib/logic'

export type CustomItem = { id: string; name: string }

export interface AppState {
  lang: Lang
  plan: Plan
  checked: string[]
  customRecipes: Recipe[]
  customItems: CustomItem[]
  city: City
  store: StoreId
  servings: number
  filters: Filters
  seen: string[]
  importsUsed: number
}

const KEY = 'mise-kz-state-v1'

const defaults: AppState = {
  lang: 'ru',
  plan: emptyPlan(),
  checked: [],
  customRecipes: [],
  customItems: [],
  city: 'almaty',
  store: 'magnum',
  servings: 2,
  filters: { halal: true, noPork: false, lactose: false, pp: false, budget: false, national: false },
  seen: [],
  importsUsed: 0,
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as Partial<AppState>
    const s = { ...defaults, ...parsed, filters: { ...defaults.filters, ...(parsed.filters ?? {}) } }
    if (!Array.isArray(s.plan) || s.plan.length !== 7) s.plan = emptyPlan()
    return s
  } catch {
    return defaults
  }
}

interface Ctx {
  s: AppState
  set: (patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void
  t: (k: DictKey, vars?: Record<string, string | number>) => string
  recipes: Recipe[]
  byId: Record<string, Recipe>
  coef: number
  addToPlan: (recipeId: string, day: number, meal: Meal, servings?: number) => void
}

const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<AppState>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      /* приватный режим — просто не сохраняем */
    }
  }, [s])

  useEffect(() => {
    document.documentElement.lang = s.lang === 'kz' ? 'kk' : s.lang
  }, [s.lang])

  const set = useCallback<Ctx['set']>((patch) => {
    setS((prev) => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }))
  }, [])

  const t = useCallback<Ctx['t']>((k, vars) => {
    const str = DICTS[s.lang][k] ?? DICTS.ru[k] ?? k
    return vars ? format(str, vars) : str
  }, [s.lang])

  const recipes = useMemo(() => [...s.customRecipes, ...RECIPES], [s.customRecipes])
  const byId = useMemo(() => Object.fromEntries(recipes.map((r) => [r.id, r])), [recipes])
  const coef = CITY_COEF[s.city] * STORES[s.store].coef

  const addToPlan = useCallback<Ctx['addToPlan']>((recipeId, day, meal, servings) => {
    setS((prev) => {
      const plan = prev.plan.map((d) => ({ ...d }))
      plan[day][meal] = { recipeId, servings: servings ?? prev.servings }
      return { ...prev, plan }
    })
  }, [])

  const value = useMemo(() => ({ s, set, t, recipes, byId, coef, addToPlan }), [s, set, t, recipes, byId, coef, addToPlan])
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const c = useContext(StoreCtx)
  if (!c) throw new Error('useStore вне StoreProvider')
  return c
}
