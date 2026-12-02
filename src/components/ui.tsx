import { createContext, useCallback, useContext, useEffect, useId, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, X } from 'lucide-react'
import type { Lang, Recipe } from '../data/recipes'
import { useStore } from '../store'

/* ---------- Toast ---------- */
type Toast = { id: number; text: string; kind: 'ok' | 'info' }
const ToastCtx = createContext<(text: string, kind?: Toast['kind']) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([])
  const push = useCallback((text: string, kind: Toast['kind'] = 'ok') => {
    const id = Date.now() + Math.random()
    setItems((x) => [...x.slice(-2), { id, text, kind }])
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 3200)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-3" aria-live="polite">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              className="pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-lift"
            >
              {t.kind === 'ok' ? <CheckCircle2 className="size-4 shrink-0 text-green-400" /> : <Info className="size-4 shrink-0 text-orange-300" />}
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

/* ---------- Modal ---------- */
export function Modal({ open, onClose, children, wide }: { open: boolean; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog" aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-lift sm:rounded-3xl sm:p-7 ${wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'}`}
          >
            <button onClick={onClose} aria-label="close" className="absolute right-4 top-4 rounded-full p-2 text-zinc-500 hover:bg-zinc-100">
              <X className="size-5" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/* ---------- изображения с запасным вариантом ---------- */
const GRADS = ['from-orange-200 to-amber-100', 'from-green-200 to-lime-100', 'from-rose-200 to-orange-100', 'from-amber-200 to-yellow-100']

export function RecipeImage({ recipe, className = '' }: { recipe: Recipe; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (!recipe.img || failed) {
    const g = GRADS[recipe.id.length % GRADS.length]
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br ${g} ${className}`}>
        <span className="text-6xl drop-shadow-sm">{recipe.emoji}</span>
      </div>
    )
  }
  return <img src={recipe.img} alt="" loading="lazy" draggable={false} onError={() => setFailed(true)} className={`object-cover ${className}`} />
}

/* ---------- логотип и переключатель языка ---------- */
export function Logo({ onClick, light }: { onClick?: () => void; light?: boolean }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2" aria-label="Mise KZ">
      <span className="grid size-9 place-items-center rounded-xl bg-sage font-display text-lg font-bold text-white shadow-soft">M</span>
      <span className={`font-display text-xl font-bold ${light ? 'text-white' : 'text-ink'}`}>
        Mise <span className="text-saffron">KZ</span>
      </span>
    </button>
  )
}

const LANGS: { id: Lang; label: string }[] = [
  { id: 'ru', label: 'RU' },
  { id: 'kz', label: 'KZ' },
  { id: 'en', label: 'ENG' },
]

export function LangSwitch() {
  const { s, set } = useStore()
  const uid = useId()
  return (
    <div className="flex rounded-full bg-zinc-100 p-1 text-xs font-semibold" role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button key={l.id} onClick={() => set({ lang: l.id })}
          className={`relative rounded-full px-2.5 py-1 transition ${s.lang === l.id ? 'text-white' : 'text-zinc-600 hover:text-ink'}`}>
          {s.lang === l.id && <motion.span layoutId={`lang-pill-${uid}`} className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', damping: 26, stiffness: 380 }} />}
          <span className="relative">{l.label}</span>
        </button>
      ))}
    </div>
  )
}

/* ---------- чипсы и бейджи ---------- */
export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${active ? 'border-sage bg-sage text-white' : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'}`}>
      {children}
    </button>
  )
}

export function Stepper({ value, onChange, min = 1, max = 8 }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div className="flex items-center rounded-full border border-zinc-200 bg-white">
      <button onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} className="grid size-8 place-items-center rounded-full text-lg font-semibold text-zinc-700 disabled:opacity-30" aria-label="−">−</button>
      <span className="w-6 text-center text-sm font-bold tabular-nums">{value}</span>
      <button onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} className="grid size-8 place-items-center rounded-full text-lg font-semibold text-zinc-700 disabled:opacity-30" aria-label="+">+</button>
    </div>
  )
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}
