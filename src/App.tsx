import { useEffect, useState } from 'react'
import { StoreProvider } from './store'
import { ToastProvider } from './components/ui'
import { Landing } from './landing/Landing'
import { Workspace } from './app/Workspace'
import type { Tab } from './app/Workspace'

const TABS: Tab[] = ['swipe', 'plan', 'shop', 'cook']

/** Маршрут в hash: #app/plan — чтобы обновление страницы и кнопка «назад» работали на GitHub Pages */
function readHash(): { view: 'landing' | 'app'; tab: Tab } {
  const [view, tab] = window.location.hash.replace(/^#\/?/, '').split('/')
  if (view === 'app') return { view: 'app', tab: TABS.includes(tab as Tab) ? (tab as Tab) : 'swipe' }
  return { view: 'landing', tab: 'swipe' }
}

export default function App() {
  const [route, setRoute] = useState(readHash)
  const [cookId, setCookId] = useState<string | null>(null)

  useEffect(() => {
    const h = () => {
      const isAnchor = /^#[a-z]+$/i.test(window.location.hash) && !window.location.hash.startsWith('#app')
      if (!isAnchor) setRoute(readHash())
    }
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])

  const openApp = (tab: Tab = 'swipe') => {
    window.location.hash = `#app/${tab}`
    window.scrollTo({ top: 0 })
  }
  const setTab = (tab: Tab) => {
    window.location.hash = `#app/${tab}`
    window.scrollTo({ top: 0 })
  }
  const exit = () => {
    history.pushState(null, '', window.location.pathname)
    setRoute({ view: 'landing', tab: 'swipe' })
    window.scrollTo({ top: 0 })
  }

  return (
    <StoreProvider>
      <ToastProvider>
        {route.view === 'app' ? (
          <Workspace tab={route.tab} setTab={setTab} cookId={cookId} setCookId={setCookId} onExit={exit} />
        ) : (
          <Landing onOpenApp={openApp} />
        )}
      </ToastProvider>
    </StoreProvider>
  )
}
