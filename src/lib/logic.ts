import { INGREDIENTS, recipeTime } from '../data/recipes'
import type { Dept, Ingredient, Lang, Meal, Recipe, Step, Unit, L } from '../data/recipes'
import { DICTS } from '../i18n'

/* ---------- типы состояния ---------- */
export type Slot = { recipeId: string; servings: number }
export type DayPlan = Partial<Record<Meal, Slot>>
export type Plan = DayPlan[]
export type City = 'almaty' | 'astana'
export type StoreId = 'magnum' | 'small' | 'galmart' | 'arbuz'
export interface Filters {
  halal: boolean
  noPork: boolean
  lactose: boolean
  pp: boolean
  budget: boolean
  national: boolean
}

export const MEALS: Meal[] = ['breakfast', 'lunch', 'dinner']
export const DEPTS: Dept[] = ['veg', 'meat', 'dairy', 'grocery', 'greens']
export const DEPT_EMOJI: Record<Dept, string> = { veg: '🥕', meat: '🥩', dairy: '🥛', grocery: '🧂', greens: '🌿' }

export const CITY_COEF: Record<City, number> = { almaty: 1, astana: 1.04 }
export const STORES: Record<StoreId, { name: string; coef: number; url: string; color: string }> = {
  magnum: { name: 'Magnum', coef: 1, url: 'https://magnum.kz', color: '#E4002B' },
  small: { name: 'Small', coef: 1.05, url: 'https://small.kz', color: '#00A651' },
  galmart: { name: 'Galmart', coef: 1.16, url: 'https://galmart.kz', color: '#1F3A93' },
  arbuz: { name: 'Arbuz.kz', coef: 1.08, url: 'https://arbuz.kz', color: '#36B24A' },
}

export const emptyPlan = (): Plan => Array.from({ length: 7 }, () => ({}))

export const tr = (x: L, lang: Lang) => x[lang] || x.ru

/* ---------- ингредиенты и цены ---------- */
export function getIng(id: string, r?: Recipe): Ingredient | undefined {
  return INGREDIENTS[id] ?? r?.extra?.[id]
}

export function ingCost(ing: Ingredient, qty: number, coef = 1) {
  const base = ing.unit === 'pcs' ? qty * ing.price : (qty / 1000) * ing.price
  return base * coef
}

export function recipeCost(r: Recipe, servings: number, coef = 1) {
  let sum = 0
  for (const [id, q] of r.ingredients) {
    const ing = getIng(id, r)
    if (ing) sum += ingCost(ing, q * servings, coef)
  }
  return Math.round(sum / 10) * 10
}

export function formatTenge(n: number) {
  return `${Math.round(n).toLocaleString('ru-RU')} ₸`
}

const roundNice = (q: number, unit: Unit) => {
  if (unit === 'pcs') return Math.max(0.5, Math.round(q * 2) / 2)
  if (q < 20) return Math.max(1, Math.round(q))
  return Math.round(q / 5) * 5
}

export function formatQty(q: number, unit: Unit, lang: Lang, shopping = false) {
  const d = DICTS[lang]
  if (unit === 'pcs') {
    const v = shopping ? Math.ceil(q - 0.01) : roundNice(q, unit)
    return `${String(v).replace('.', ',')} ${d.unitPcs}`
  }
  const v = roundNice(q, unit)
  if (v >= 1000) {
    const big = Math.round(v / 100) / 10
    return `${String(big).replace('.', ',')} ${unit === 'g' ? d.unitKg : d.unitL}`
  }
  return `${v} ${unit === 'g' ? d.unitG : d.unitMl}`
}

/* ---------- фильтры ---------- */
export function passFilters(r: Recipe, f: Filters, coef = 1) {
  if (f.halal && !r.halal) return false
  if (f.noPork && r.pork) return false
  if (f.lactose && r.lactose) return false
  if (f.pp && !r.pp) return false
  if (f.national && !r.national) return false
  if (f.budget && recipeCost(r, 4, coef) > 5000) return false
  return true
}

/* ---------- план ---------- */
export function findFreeSlot(plan: Plan, r: Recipe): { day: number; meal: Meal } | null {
  for (const meal of r.meals) for (let d = 0; d < 7; d++) if (!plan[d][meal]) return { day: d, meal }
  for (let d = 0; d < 7; d++) for (const meal of MEALS) if (!plan[d][meal]) return { day: d, meal }
  return null
}

export function planCost(plan: Plan, byId: Record<string, Recipe>, coef = 1) {
  let s = 0
  plan.forEach((day) => MEALS.forEach((m) => {
    const slot = day[m]
    const r = slot && byId[slot.recipeId]
    if (slot && r) s += recipeCost(r, slot.servings, coef)
  }))
  return s
}

export function planCount(plan: Plan) {
  return plan.reduce((n, d) => n + MEALS.filter((m) => d[m]).length, 0)
}

export function generatePlan(opts: {
  recipes: Recipe[]
  budget: number
  servings: number
  meals: Meal[]
  filters: Filters
  coef: number
}): Plan {
  const { recipes, budget, servings, meals, filters, coef } = opts
  const pool = recipes.filter((r) => passFilters(r, { ...filters, budget: false }, coef))
  const plan = emptyPlan()
  const cost = (r: Recipe) => recipeCost(r, servings, coef)
  const byMeal: Record<Meal, Recipe[]> = { breakfast: [], lunch: [], dinner: [] }
  for (const m of meals) byMeal[m] = pool.filter((r) => r.meals.includes(m))
  const shuffle = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1])

  for (const m of meals) {
    const cands = byMeal[m]
    if (!cands.length) continue
    let queue: Recipe[] = []
    for (let d = 0; d < 7; d++) {
      if (!queue.length) queue = shuffle(cands)
      let pick = queue.shift()!
      // избегаем одинакового блюда в один день в обед и ужин
      const sameDay = Object.values(plan[d]).some((s) => s?.recipeId === pick.id)
      if (sameDay && queue.length) { queue.push(pick); pick = queue.shift()! }
      plan[d][m] = { recipeId: pick.id, servings }
    }
  }

  // подгоняем под бюджет: дорогие слоты заменяем на более дешёвые
  const byId = Object.fromEntries(recipes.map((r) => [r.id, r]))
  for (let guard = 0; guard < 60 && planCost(plan, byId, coef) > budget; guard++) {
    let worst: { d: number; m: Meal; c: number } | null = null
    plan.forEach((day, d) => meals.forEach((m) => {
      const s = day[m]
      if (!s) return
      const c = cost(byId[s.recipeId])
      if (!worst || c > worst.c) worst = { d, m, c }
    }))
    if (!worst) break
    const w = worst as { d: number; m: Meal; c: number }
    const cheaper = byMeal[w.m].filter((r) => cost(r) < w.c).sort((a, b) => cost(b) - cost(a))
    if (!cheaper.length) break
    const alt = cheaper[Math.floor(Math.random() * Math.min(2, cheaper.length))]
    plan[w.d][w.m] = { recipeId: alt.id, servings }
    // если все варианты дороже — остановимся
    if (cheaper.length === 0) break
  }
  return plan
}

/* ---------- список покупок ---------- */
export interface ShopItem {
  key: string
  name: string
  emoji: string
  unit: Unit
  dept: Dept
  qty: number
  cost: number
  dishes: string[]
}

export function buildShopping(plan: Plan, byId: Record<string, Recipe>, lang: Lang, coef: number): ShopItem[] {
  const map = new Map<string, { ing: Ingredient; qty: number; dishes: Set<string> }>()
  plan.forEach((day) => MEALS.forEach((m) => {
    const slot = day[m]
    const r = slot && byId[slot.recipeId]
    if (!slot || !r) return
    for (const [id, q] of r.ingredients) {
      const ing = getIng(id, r)
      if (!ing) continue
      const key = INGREDIENTS[id] ? id : `x:${ing.name.ru.toLowerCase()}:${ing.unit}`
      const cur = map.get(key) ?? { ing, qty: 0, dishes: new Set<string>() }
      cur.qty += q * slot.servings
      cur.dishes.add(tr(r.title, lang))
      map.set(key, cur)
    }
  }))
  return [...map.entries()].map(([key, v]) => {
    const buyQty = v.ing.unit === 'pcs' ? Math.ceil(v.qty - 0.01) : v.qty
    return {
      key,
      name: tr(v.ing.name, lang),
      emoji: v.ing.emoji,
      unit: v.ing.unit,
      dept: v.ing.dept,
      qty: v.qty,
      cost: Math.round(ingCost(v.ing, buyQty, coef)),
      dishes: [...v.dishes],
    }
  }).sort((a, b) => a.name.localeCompare(b.name, 'ru'))
}

/* ---------- обратный таймлайн ---------- */
export interface TimelineEvent {
  recipe: Recipe
  step: Step
  index: number
  start: number // минуты от полуночи
  end: number
}

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}
export const toHHMM = (min: number) => {
  const x = ((Math.round(min) % 1440) + 1440) % 1440
  return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`
}

export function backwardsTimeline(recipes: Recipe[], serve: string) {
  const T = toMin(serve)
  const events: TimelineEvent[] = []
  for (const r of recipes) {
    let t = T - recipeTime(r)
    r.steps.forEach((step, index) => {
      events.push({ recipe: r, step, index, start: t, end: t + step.min })
      t += step.min
    })
  }
  events.sort((a, b) => a.start - b.start)
  const conflicts: { a: TimelineEvent; b: TimelineEvent; at: number }[] = []
  const ovens = events.filter((e) => e.step.oven)
  for (let i = 0; i < ovens.length; i++)
    for (let j = i + 1; j < ovens.length; j++) {
      const a = ovens[i], b = ovens[j]
      if (a.recipe.id !== b.recipe.id && a.step.oven !== b.step.oven && a.start < b.end && b.start < a.end)
        conflicts.push({ a, b, at: Math.max(a.start, b.start) })
    }
  return { events, conflicts, earliest: events.length ? events[0].start : T }
}

/* ---------- ИИ-импорт (локальный парсер) ---------- */
const UNIT_RE = '(кг|килограмм[а-яё]*|грамм[а-яё]*|гр?\\.?|мл|литр[а-яё]*|л|шт\\.?|штук[а-яё]*|дана|зубч[а-яё]*|ст\\.?\\s?л\\.?|ч\\.?\\s?л\\.?|pcs|kg|g|ml|tbsp|tsp)'
const NUM_RE = '(\\d+(?:[.,]\\d+)?|½|¼)'

function normUnit(u: string | undefined, n: number): { qty: number; unit: Unit } {
  const s = (u || '').toLowerCase().replace(/\s/g, '')
  if (/^(кг|килограмм|kg)/.test(s)) return { qty: n * 1000, unit: 'g' }
  if (/^(гр?|грамм|g)\.?$/.test(s) || s.startsWith('грамм')) return { qty: n, unit: 'g' }
  if (/^(мл|ml)/.test(s)) return { qty: n, unit: 'ml' }
  if (/^(л|литр)/.test(s)) return { qty: n * 1000, unit: 'ml' }
  if (/^(ст\.?л|tbsp)/.test(s)) return { qty: n * 15, unit: 'g' }
  if (/^(ч\.?л|tsp)/.test(s)) return { qty: n * 5, unit: 'g' }
  return { qty: n, unit: 'pcs' }
}

const DEPT_HINTS: [Dept, RegExp][] = [
  ['meat', /(мяс|кур|говяд|баран|фарш|филе|печен|индейк|chicken|beef|lamb|meat|ет|тауық)/i],
  ['dairy', /(молок|сыр|сметан|творог|сливк|масло слив|йогурт|кефир|яйц|milk|cheese|cream|egg|сүт|ірімшік|жұмыртқа)/i],
  ['greens', /(укроп|петруш|кинз|зелен|базилик|мят|шпинат|салат|herb|dill|parsley|spinach|көк)/i],
  ['veg', /(лук|морков|картоф|помидор|томат|огур|перец|чеснок|капуст|тыкв|баклаж|кабач|яблок|лимон|onion|carrot|potato|tomato|pepper|garlic|пияз|сәбіз|картоп)/i],
]
const DEPT_PRICE: Record<Dept, { g: number; pcs: number }> = {
  meat: { g: 3800, pcs: 900 }, dairy: { g: 1800, pcs: 400 }, greens: { g: 2400, pcs: 200 },
  veg: { g: 400, pcs: 90 }, grocery: { g: 900, pcs: 300 },
}

function matchIngredient(name: string): string | null {
  const n = name.toLowerCase().replace(/ё/g, 'е').trim()
  let best: string | null = null
  let bestLen = 0
  for (const [id, ing] of Object.entries(INGREDIENTS)) {
    for (const v of [ing.name.ru, ing.name.kz, ing.name.en]) {
      const s = v.toLowerCase().replace(/ё/g, 'е')
      let k = 0
      while (k < n.length && k < s.length && n[k] === s[k]) k++
      if (k > bestLen) { bestLen = k; best = id }
    }
  }
  return bestLen >= 4 || (bestLen >= 3 && n.length <= 4) ? best : null
}

export interface ImportResult { recipe: Recipe; ok: boolean }

const PCS_GRAMS = 100

export function parseRecipeText(text: string, lang: Lang, source = 'text'): ImportResult {
  const lines = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
  let title = ''
  let servings = 4
  const ingredients: [string, number][] = []
  const extra: Record<string, Ingredient> = {}
  const steps: Step[] = []
  const reA = new RegExp(`^[-•*·\\s]*([^\\d]+?)\\s*[—:–-]?\\s*${NUM_RE}\\s*${UNIT_RE}?\\.?\\s*$`, 'i')
  const reB = new RegExp(`^[-•*·\\s]*${NUM_RE}\\s*${UNIT_RE}?\\s+(.+)$`, 'i')

  const sv = text.match(/(?:на|for|порц\w*:?)\s*(\d+)\s*(порц|serv|адам)/i) || text.match(/(\d+)\s*(?:порц|servings|порция)/i)
  if (sv) servings = Math.max(1, Math.min(12, Number(sv[1])))

  for (const line of lines) {
    if (/(порц|serving|адамға)/i.test(line) && line.length < 25) continue
    const isStep = /^(\d+[.)]|шаг|step|қадам)/i.test(line)
    let m = !isStep ? line.match(reA) : null
    let name = '', num = 0, unit: string | undefined
    if (m) { name = m[1]; num = parseNum(m[2]); unit = m[3] }
    else if (!isStep && (m = line.match(reB))) { num = parseNum(m[1]); unit = m[2]; name = m[3] }

    if (name && num > 0 && name.length < 40) {
      const { qty, unit: u } = normUnit(unit, num)
      const id = matchIngredient(name)
      if (id) {
        const base = INGREDIENTS[id]
        let q = qty
        if (base.unit === 'pcs' && u !== 'pcs') q = qty / PCS_GRAMS
        if (base.unit !== 'pcs' && u === 'pcs') q = qty * PCS_GRAMS
        ingredients.push([id, q / servings])
      } else {
        const clean = name.replace(/[,.;:]+$/, '').trim()
        const dept = DEPT_HINTS.find(([, re]) => re.test(clean))?.[0] ?? 'grocery'
        const key = `x-${clean.toLowerCase().replace(/\s+/g, '-')}`
        extra[key] = {
          name: { ru: cap(clean), kz: cap(clean), en: cap(clean) },
          unit: u, dept,
          price: u === 'pcs' ? DEPT_PRICE[dept].pcs : DEPT_PRICE[dept].g,
          emoji: '🛍️',
        }
        ingredients.push([key, qty / servings])
      }
      continue
    }
    if (!title && !isStep && line.length < 70) { title = line.replace(/^#+\s*/, ''); continue }
    const body = line.replace(/^(\d+[.)]\s*|шаг\s*\d*[:.]?\s*|step\s*\d*[:.]?\s*)/i, '')
    if (body.length > 3) {
      const mm = body.match(/(\d+)\s*(мин|min|минут)/i)
      const hh = body.match(/(\d+(?:[.,]\d+)?)\s*(час|ч\.|hour|сағат)/i)
      const min = mm ? Number(mm[1]) : hh ? Math.round(parseNum(hh[1]) * 60) : 5
      const t = { ru: body, kz: body, en: body }
      steps.push({ t, min, timer: Boolean(mm || hh) })
    }
  }
  const d = DICTS[lang]
  const recipe: Recipe = {
    id: `custom-${Date.now().toString(36)}`,
    title: { ru: title || d.myRecipe, kz: title || d.myRecipe, en: title || d.myRecipe },
    subtitle: { ru: `Импорт: ${source}`, kz: `Импорт: ${source}`, en: `Imported: ${source}` },
    img: '',
    emoji: '🍽️',
    meals: ['lunch', 'dinner'],
    kcal: Math.round(350 + Math.min(ingredients.length, 10) * 35),
    halal: !/(свин|бекон|pork|bacon|шошқа|вино|wine)/i.test(text),
    pork: /(свин|бекон|pork|bacon|шошқа)/i.test(text),
    lactose: /(молок|сыр|сливк|сметан|творог|масло слив|milk|cheese|cream|butter)/i.test(text),
    pp: false,
    national: false,
    ingredients,
    steps: steps.length ? steps : [{ t: { ru: 'Приготовьте по своему вкусу.', kz: 'Өз талғамыңызша дайындаңыз.', en: 'Cook to taste.' }, min: 20, timer: true }],
    extra,
    custom: true,
    source,
  }
  return { recipe, ok: ingredients.length >= 2 }
}

const parseNum = (s: string) => (s === '½' ? 0.5 : s === '¼' ? 0.25 : Number(s.replace(',', '.')))
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** «ИИ» для ссылок: определяем платформу и собираем структурированный рецепт */
const LINK_TEMPLATES = [
  `Курица в сливочно-чесночном соусе
на 4 порции
Куриное филе 600 г
Сливки 20% 200 мл
Чеснок 4 зубчика
Пармезан 60 г
Шпинат 100 г
Лук 1 шт
1. Нарежьте филе, посолите и обжарьте 7 минут до корочки.
2. Добавьте лук и чеснок, готовьте 3 минуты.
3. Влейте сливки, добавьте шпинат и пармезан, томите 6 минут.
4. Подавайте с рисом или пастой.`,
  `Лагман по-быстрому из Reels
на 3 порции
Говядина 450 г
Лапша для лагмана 350 г
Болгарский перец 2 шт
Помидоры 3 шт
Лук 1 шт
Чеснок 3 зубчика
Томатная паста 2 ст.л
1. Обжарьте мясо соломкой 8 минут на сильном огне.
2. Добавьте овощи и пасту, тушите 15 минут.
3. Отварите лапшу 6 минут, промойте.
4. Соедините и подавайте горячим.`,
  `Овощной суп-пюре с тыквой
на 4 порции
Тыква 800 г
Морковь 2 шт
Лук 1 шт
Сливки 20% 150 мл
Чеснок 2 зубчика
1. Нарежьте овощи кубиками.
2. Варите в 1 л воды 20 минут.
3. Пюрируйте блендером, влейте сливки и прогрейте 3 минуты.
4. Подавайте с тыквенными семечками.`,
]

export function detectPlatform(url: string) {
  if (/tiktok/i.test(url)) return 'TikTok'
  if (/instagram|instagr\.am/i.test(url)) return 'Instagram Reels'
  if (/youtu/i.test(url)) return 'YouTube'
  if (/^https?:\/\//i.test(url)) return url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]
  return ''
}

export function parseRecipeLink(url: string, lang: Lang): ImportResult {
  const platform = detectPlatform(url) || 'web'
  let h = 0
  for (const c of url) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const tpl = /lagman|лагман/i.test(url) ? LINK_TEMPLATES[1] : /soup|суп|pumpkin|тыкв/i.test(url) ? LINK_TEMPLATES[2] : LINK_TEMPLATES[h % LINK_TEMPLATES.length]
  return parseRecipeText(tpl, lang, platform)
}

export const EXAMPLE_TEXT = `Куырдак с картошкой
на 4 порции
Баранина 600 г
Картофель 6 шт
Лук 2 шт
Масло растительное 4 ст.л
Зира 1 ч.л
1. Обжарьте мясо 15 минут до корочки.
2. Добавьте лук и жарьте ещё 5 минут.
3. Отдельно обжарьте картофель 15 минут.
4. Соедините, приправьте зирой и томите 5 минут.`
