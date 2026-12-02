import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, ExternalLink, MessageCircle, Plus, RotateCcw, Send, ShoppingBag, Trash2 } from 'lucide-react'
import type { Dept } from '../data/recipes'
import { useStore } from '../store'
import { Modal, copyText, useToast } from '../components/ui'
import { DEPTS, DEPT_EMOJI, STORES, buildShopping, formatQty, formatTenge } from '../lib/logic'
import type { City, StoreId } from '../lib/logic'
import type { DictKey } from '../i18n'

const DEPT_KEY: Record<Dept, DictKey> = { veg: 'deptVeg', meat: 'deptMeat', dairy: 'deptDairy', grocery: 'deptGrocery', greens: 'deptGreens' }

export function ShoppingTab({ goSwipe }: { goSwipe: () => void }) {
  const { s, set, t, byId, coef } = useStore()
  const toast = useToast()
  const [newItem, setNewItem] = useState('')
  const [order, setOrder] = useState<null | 'arbuz' | 'kaspi'>(null)

  const items = useMemo(() => buildShopping(s.plan, byId, s.lang, coef), [s.plan, byId, s.lang, coef])
  const isChecked = (k: string) => s.checked.includes(k)
  const toggle = (k: string) => set((p) => ({ checked: p.checked.includes(k) ? p.checked.filter((x) => x !== k) : [...p.checked, k] }))

  const total = items.reduce((sum, i) => sum + i.cost, 0)
  const left = items.filter((i) => !isChecked(i.key)).reduce((sum, i) => sum + i.cost, 0)
  const allKeys = [...items.map((i) => i.key), ...s.customItems.map((c) => c.id)]
  const doneCount = allKeys.filter(isChecked).length
  const store = STORES[s.store]

  const buildText = () => {
    const lines = [t('waHeader'), `📍 ${store.name} · ${t(s.city)}`, '']
    for (const d of DEPTS) {
      const list = items.filter((i) => i.dept === d)
      if (!list.length) continue
      lines.push(`${DEPT_EMOJI[d]} *${t(DEPT_KEY[d])}*`)
      for (const i of list) {
        const q = formatQty(i.qty, i.unit, s.lang, true)
        lines.push(isChecked(i.key) ? `✅ ~${i.name} — ${q}~` : `▫️ ${i.name} — ${q} (≈ ${formatTenge(i.cost)})`)
      }
      lines.push('')
    }
    if (s.customItems.length) {
      lines.push(`📝 *${t('customItems')}*`)
      s.customItems.forEach((c) => lines.push(isChecked(c.id) ? `✅ ~${c.name}~` : `▫️ ${c.name}`))
      lines.push('')
    }
    lines.push(`${t('waTotal')}: *${formatTenge(left)}*`)
    lines.push('— Mise KZ 🍽️')
    return lines.join('\n')
  }

  const copyWA = async () => {
    const ok = await copyText(buildText())
    toast(ok ? t('copied') : 'Clipboard error', ok ? 'ok' : 'info')
  }

  const addCustom = () => {
    const name = newItem.trim()
    if (!name) return
    set((p) => ({ customItems: [...p.customItems, { id: `c-${Date.now()}`, name }] }))
    setNewItem('')
  }

  if (!items.length && !s.customItems.length) {
    return (
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('shopTitle')}</h1>
        <div className="mt-8 flex flex-col items-center rounded-3xl border-2 border-dashed border-zinc-200 bg-white px-6 py-16 text-center">
          <ShoppingBag className="size-12 text-zinc-300" />
          <h2 className="mt-4 text-xl font-bold">{t('shopEmpty')}</h2>
          <p className="mt-1 max-w-sm text-zinc-500">{t('shopEmptyDesc')}</p>
          <button onClick={goSwipe} className="mt-6 rounded-full bg-sage px-6 py-3 font-semibold text-white">{t('goSwipe')}</button>
        </div>
      </div>
    )
  }

  const orderStore = order === 'arbuz' ? { name: 'Arbuz.kz', url: 'https://arbuz.kz' } : { name: t('orderKaspi'), url: 'https://kaspi.kz/shop/' }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('shopTitle')}</h1>
          <p className="mt-1 max-w-xl text-zinc-500">{t('shopSub')}</p>
        </div>
        {doneCount > 0 && (
          <button onClick={() => set({ checked: [] })} className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-600">
            <RotateCcw className="size-4" /> {t('resetChecks')}
          </button>
        )}
      </div>

      {/* магазин и город */}
      <div className="no-scrollbar -mx-4 mt-5 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-zinc-400">{t('store')}</span>
        {(Object.keys(STORES) as StoreId[]).map((id) => (
          <button key={id} onClick={() => set({ store: id })}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${s.store === id ? 'border-transparent text-white' : 'border-zinc-200 bg-white text-zinc-700'}`}
            style={s.store === id ? { background: STORES[id].color } : undefined}>
            {STORES[id].name}
          </button>
        ))}
        <span className="mx-1 h-5 w-px shrink-0 bg-zinc-200" />
        {(['almaty', 'astana'] as City[]).map((c) => (
          <button key={c} onClick={() => set({ city: c })}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${s.city === c ? 'bg-ink text-white' : 'bg-white text-zinc-600 ring-1 ring-zinc-200'}`}>{t(c)}</button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          {DEPTS.map((d) => {
            const list = items.filter((i) => i.dept === d)
            if (!list.length) return null
            const sub = list.reduce((x, i) => x + i.cost, 0)
            return (
              <section key={d} className="overflow-hidden rounded-3xl border border-zinc-100 bg-white">
                <header className={`flex items-center justify-between px-5 py-3 ${d === 'meat' ? 'bg-sage-50' : 'bg-zinc-50/70'}`}>
                  <h2 className="font-bold">{DEPT_EMOJI[d]} {t(DEPT_KEY[d])} {d === 'meat' && !list.some((i) => i.key === 'bacon') && <span className="ml-1 rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold uppercase text-white">Halal</span>}</h2>
                  <span className="text-sm font-semibold text-zinc-500">{formatTenge(sub)}</span>
                </header>
                <ul className="divide-y divide-zinc-100">
                  {list.map((i) => {
                    const on = isChecked(i.key)
                    return (
                      <li key={i.key}>
                        <button onClick={() => toggle(i.key)} className="flex w-full items-center gap-3 px-5 py-3 text-left transition hover:bg-cream">
                          <span className={`grid size-6 shrink-0 place-items-center rounded-lg border-2 transition ${on ? 'border-sage bg-sage text-white' : 'border-zinc-300'}`}>
                            {on && <Check className="size-4" strokeWidth={3} />}
                          </span>
                          <span className="text-xl">{i.emoji}</span>
                          <span className="min-w-0 flex-1">
                            <span className={`block font-medium transition ${on ? 'text-zinc-400 line-through' : ''}`}>{i.name}</span>
                            <span className="block truncate text-xs text-zinc-400">{t('forDishes')}: {i.dishes.join(', ')}</span>
                          </span>
                          <span className="text-right">
                            <span className={`block font-semibold tabular-nums ${on ? 'text-zinc-400' : ''}`}>{formatQty(i.qty, i.unit, s.lang, true)}</span>
                            <span className="block text-xs tabular-nums text-zinc-400">≈ {formatTenge(i.cost)}</span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}

          <section className="overflow-hidden rounded-3xl border border-zinc-100 bg-white">
            <header className="bg-zinc-50/70 px-5 py-3 font-bold">📝 {t('customItems')}</header>
            <ul className="divide-y divide-zinc-100">
              {s.customItems.map((c) => {
                const on = isChecked(c.id)
                return (
                  <li key={c.id} className="flex items-center gap-3 px-5 py-3">
                    <button onClick={() => toggle(c.id)} className={`grid size-6 shrink-0 place-items-center rounded-lg border-2 ${on ? 'border-sage bg-sage text-white' : 'border-zinc-300'}`} aria-label={c.name}>
                      {on && <Check className="size-4" strokeWidth={3} />}
                    </button>
                    <span className={`flex-1 ${on ? 'text-zinc-400 line-through' : ''}`}>{c.name}</span>
                    <button onClick={() => set((p) => ({ customItems: p.customItems.filter((x) => x.id !== c.id) }))} className="p-1 text-zinc-300 hover:text-rose-500" aria-label="delete">
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                )
              })}
            </ul>
            <form onSubmit={(e) => { e.preventDefault(); addCustom() }} className="flex gap-2 border-t border-zinc-100 p-3">
              <input value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder={t('addItemPh')}
                className="min-w-0 flex-1 rounded-xl bg-cream px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sage/40" />
              <button className="grid size-9 place-items-center rounded-xl bg-ink text-white" aria-label="add"><Plus className="size-4" /></button>
            </form>
          </section>
        </div>

        {/* итог и экспорт */}
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="rounded-3xl bg-ink p-5 text-white shadow-lift">
            <div className="flex items-center justify-between text-sm text-zinc-400">
              <span>{t('bought')}: {doneCount} / {allKeys.length}</span>
              <span>{store.name} · {t(s.city)}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div className="h-full rounded-full bg-sage" animate={{ width: `${allKeys.length ? (doneCount / allKeys.length) * 100 : 0}%` }} />
            </div>
            <div className="mt-5 flex items-end justify-between">
              <div>
                <p className="text-sm text-zinc-400">{t('remaining')}</p>
                <AnimatePresence mode="popLayout">
                  <motion.p key={left} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display text-4xl font-bold">{formatTenge(left)}</motion.p>
                </AnimatePresence>
              </div>
              <p className="text-right text-sm text-zinc-400">{t('total')}<br /><b className="text-white">{formatTenge(total)}</b></p>
            </div>

            <button onClick={copyWA} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3.5 font-semibold text-white transition hover:brightness-95 active:scale-[0.98]">
              <Copy className="size-5" /> {t('copyWA')}
            </button>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <a href={`https://wa.me/?text=${encodeURIComponent(buildText())}`} target="_blank" rel="noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-white/10 py-2.5 text-sm font-semibold hover:bg-white/20">
                <MessageCircle className="size-4" /> {t('sendWA')}
              </a>
              <a href={`https://t.me/share/url?url=${encodeURIComponent('https://mise.kz')}&text=${encodeURIComponent(buildText())}`} target="_blank" rel="noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-white/10 py-2.5 text-sm font-semibold hover:bg-white/20">
                <Send className="size-4" /> {t('sendTG')}
              </a>
            </div>
          </div>

          <div className="mt-3 grid gap-2">
            <button onClick={() => setOrder('arbuz')} className="flex items-center justify-between rounded-2xl bg-[#36B24A] px-4 py-3.5 font-semibold text-white transition hover:brightness-95">
              🍉 {t('orderArbuz')} <ExternalLink className="size-4" />
            </button>
            <button onClick={() => setOrder('kaspi')} className="flex items-center justify-between rounded-2xl bg-[#F14635] px-4 py-3.5 font-semibold text-white transition hover:brightness-95">
              🛍️ {t('orderKaspi')} <ExternalLink className="size-4" />
            </button>
          </div>
        </aside>
      </div>

      <Modal open={!!order} onClose={() => setOrder(null)}>
        <h2 className="pr-8 text-xl font-bold">{t('orderTitle', { store: orderStore.name })}</h2>
        <p className="mt-2 text-sm text-zinc-600">{t('orderDesc', { store: orderStore.name })}</p>
        <pre className="mt-4 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-cream p-4 font-sans text-sm text-zinc-700">{buildText()}</pre>
        <div className="mt-4 flex gap-2">
          <button onClick={() => setOrder(null)} className="flex-1 rounded-full border border-zinc-200 py-3 font-semibold">{t('close')}</button>
          <button onClick={async () => { await copyText(buildText()); toast(t('copied')); window.open(orderStore.url, '_blank', 'noopener'); setOrder(null) }}
            className="flex flex-[2] items-center justify-center gap-2 rounded-full bg-sage py-3 font-semibold text-white">
            <Copy className="size-4" /> {t('orderGo')}
          </button>
        </div>
      </Modal>
    </div>
  )
}
