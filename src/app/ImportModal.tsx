import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, Link2, Loader2, Sparkles, Wand2 } from 'lucide-react'
import { useStore } from '../store'
import { Modal, useToast } from '../components/ui'
import { IngredientList, RecipeStats } from '../components/RecipeCard'
import { EXAMPLE_TEXT, detectPlatform, parseRecipeLink, parseRecipeText, tr } from '../lib/logic'
import type { ImportResult } from '../lib/logic'

const FREE_IMPORTS = 3

export function ImportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { s, set, t } = useStore()
  const toast = useToast()
  const [mode, setMode] = useState<'link' | 'text'>('link')
  const [link, setLink] = useState('')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [error, setError] = useState('')
  const [title, setTitle] = useState('')

  useEffect(() => {
    if (!open) { setResult(null); setError(''); setBusy(false) }
  }, [open])

  const left = Math.max(0, FREE_IMPORTS - s.importsUsed)
  const platform = detectPlatform(link)

  const parse = () => {
    setError('')
    setResult(null)
    if (mode === 'link' && !platform) return setError(t('impInvalid'))
    if (mode === 'text' && text.trim().length < 10) return setError(t('impInvalid'))
    setBusy(true)
    setTimeout(() => {
      const res = mode === 'link' ? parseRecipeLink(link, s.lang) : parseRecipeText(text, s.lang, t('impText'))
      setBusy(false)
      if (!res.ok) return setError(t('impInvalid'))
      setResult(res)
      setTitle(tr(res.recipe.title, s.lang))
    }, 1300)
  }

  const save = () => {
    if (!result) return
    const name = title.trim() || tr(result.recipe.title, s.lang)
    const recipe = { ...result.recipe, title: { ru: name, kz: name, en: name } }
    set((p) => ({ customRecipes: [recipe, ...p.customRecipes], importsUsed: p.importsUsed + 1 }))
    toast(t('impSaved', { name }))
    if (left === 0) toast(t('impPro'), 'info')
    onClose()
    setLink('')
    setText('')
  }

  return (
    <Modal open={open} onClose={onClose} wide>
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-saffron-50 text-saffron"><Wand2 className="size-5" /></span>
        <div>
          <h2 className="text-xl font-bold">{t('impTitle')}</h2>
          <p className="text-xs font-semibold text-saffron">{t('impLeft', { n: left })}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-zinc-600">{t('impSub')}</p>

      <div className="mt-4 inline-flex rounded-full bg-zinc-100 p-1 text-sm font-semibold">
        {(['link', 'text'] as const).map((m) => (
          <button key={m} onClick={() => { setMode(m); setResult(null); setError('') }}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 ${mode === m ? 'bg-white shadow-soft' : 'text-zinc-500'}`}>
            {m === 'link' ? <Link2 className="size-4" /> : <FileText className="size-4" />}
            {m === 'link' ? t('impLink') : t('impText')}
          </button>
        ))}
      </div>

      {mode === 'link' ? (
        <div className="mt-4">
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder={t('impLinkPh')} inputMode="url"
            className="w-full rounded-2xl border border-zinc-200 bg-cream px-4 py-3 outline-none focus:border-sage" />
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            {['https://www.tiktok.com/@almaty.kitchen/video/7301', 'https://www.instagram.com/reel/lagman-za-30-minut', 'https://youtu.be/pumpkin-soup'].map((ex) => (
              <button key={ex} onClick={() => setLink(ex)} className="rounded-full bg-zinc-100 px-2.5 py-1 text-zinc-600 hover:bg-zinc-200">
                {t('impExample')}: {detectPlatform(ex)}
              </button>
            ))}
          </div>
          {platform && <p className="mt-2 text-xs font-semibold text-sage">✓ {t('impFrom')}: {platform}</p>}
        </div>
      ) : (
        <div className="mt-4">
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={t('impTextPh')} rows={7}
            className="w-full resize-y rounded-2xl border border-zinc-200 bg-cream px-4 py-3 font-mono text-sm outline-none focus:border-sage" />
          <button onClick={() => setText(EXAMPLE_TEXT)} className="mt-1 text-xs font-semibold text-saffron hover:underline">{t('impExample')} →</button>
        </div>
      )}

      {error && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}

      {!result && (
        <button onClick={parse} disabled={busy}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 font-semibold text-white disabled:opacity-70">
          {busy ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5" />}
          {busy ? t('impParsing') : t('impParse')}
        </button>
      )}

      {busy && (
        <div className="mt-4 space-y-2">
          {[70, 90, 55].map((w, i) => (
            <motion.div key={i} className="h-3 rounded-full bg-zinc-100" style={{ width: `${w}%` }}
              animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.15 }} />
          ))}
        </div>
      )}

      {result && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5 space-y-4 rounded-3xl border border-zinc-100 bg-cream p-4">
          <input value={title} onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-transparent font-display text-2xl font-bold outline-none" />
          <RecipeStats r={result.recipe} servings={s.servings} />
          <div>
            <p className="text-sm font-semibold text-zinc-500">{t('ingredients')} · {t('forServings', { n: s.servings })}</p>
            <IngredientList r={result.recipe} servings={s.servings} />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-500">{t('impSteps')}</p>
            <ol className="mt-1 space-y-1 text-sm text-zinc-700">
              {result.recipe.steps.map((st, i) => <li key={i}><b className="text-saffron">{i + 1}.</b> {tr(st.t, s.lang)}{st.timer && <span className="ml-1 text-xs text-zinc-400">⏱ {st.min} {t('min')}</span>}</li>)}
            </ol>
          </div>
          <button onClick={save} className="flex w-full items-center justify-center gap-2 rounded-full bg-sage py-3.5 font-semibold text-white hover:bg-sage-700">
            {t('impSave')}
          </button>
        </motion.div>
      )}
    </Modal>
  )
}
