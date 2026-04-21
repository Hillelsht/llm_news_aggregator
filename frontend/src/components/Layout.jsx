import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { fetchNewArticles } from '../services/api.js'
import AIAssistant from './AIAssistant.jsx'
import RecommendationPanel from './RecommendationPanel.jsx'

export default function Layout({ children }) {
  const [fetching, setFetching] = useState(false)
  const [fetchMsg, setFetchMsg] = useState(null)
  const [aiOpen, setAiOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  async function handleFetch() {
    setFetching(true)
    setFetchMsg(null)
    try {
      const { data } = await fetchNewArticles()
      setFetchMsg(`${data.new} new articles`)
      setTimeout(() => setFetchMsg(null), 4000)
    } catch {
      setFetchMsg('Fetch failed')
    } finally {
      setFetching(false)
    }
  }

  const isActive = (path) => location.pathname === path

  const navLink = (to, label, icon) => (
    <Link
      to={to}
      onClick={() => setMenuOpen(false)}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
        isActive(to)
          ? 'bg-white/15 text-white'
          : 'text-indigo-200 hover:text-white hover:bg-white/10'
      }`}
    >
      <span>{icon}</span>
      {label}
    </Link>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 sticky top-0 z-20 shadow-lg shadow-indigo-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-6">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center text-white font-bold text-sm backdrop-blur-sm group-hover:bg-white/30 transition-colors">
                AI
              </div>
              <span className="text-lg font-bold text-white tracking-tight hidden sm:block">
                LLM News
              </span>
            </Link>
            <nav className="hidden md:flex gap-1 ml-4">
              {navLink('/', 'Feed', '📡')}
              {navLink('/bookmarks', 'Bookmarks', '🔖')}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {fetchMsg && (
              <span className="animate-fade-in text-xs font-medium bg-emerald-400/20 text-emerald-200 px-2.5 py-1 rounded-full hidden sm:inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                {fetchMsg}
              </span>
            )}
            <button
              onClick={handleFetch}
              disabled={fetching}
              className="text-sm font-medium bg-white/15 backdrop-blur-sm text-white px-4 py-2 rounded-lg hover:bg-white/25 disabled:opacity-50 transition-all border border-white/10"
            >
              {fetching ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Fetching…
                </span>
              ) : '⟳ Refresh feeds'}
            </button>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="md:hidden p-2 rounded-lg text-white/70 hover:bg-white/10 transition-colors"
              aria-label="Toggle menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-white/10 bg-indigo-800/50 backdrop-blur px-4 py-3 flex flex-col gap-1 animate-fade-in">
            {navLink('/', 'Feed', '📡')}
            {navLink('/bookmarks', 'Bookmarks', '🔖')}
          </div>
        )}
      </header>

      {/* Main + sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex-1 w-full flex gap-6">
        <main className="flex-1 min-w-0">{children}</main>
        <aside className="hidden lg:block w-80 shrink-0">
          <div className="sticky top-20">
            <RecommendationPanel />
          </div>
        </aside>
      </div>

      <footer className="bg-white/60 backdrop-blur-sm border-t border-slate-200 text-center text-xs text-slate-400 py-4">
        LLM &amp; Data Science News Aggregator · Powered by AWS Bedrock
      </footer>

      {/* FAB */}
      <button
        onClick={() => setAiOpen(true)}
        className={`fixed bottom-6 right-6 z-30 bg-gradient-to-br from-indigo-600 to-violet-600 text-white w-14 h-14 rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 text-xl flex items-center justify-center transition-all ${!aiOpen ? 'animate-pulse-glow' : ''}`}
        title="Open AI Assistant"
      >
        ✨
      </button>

      {/* AI Assistant */}
      {aiOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-white flex flex-col md:hidden animate-slide-up">
            <AIAssistant onClose={() => setAiOpen(false)} />
          </div>
          <div className="hidden md:flex fixed bottom-24 right-6 z-40 w-[420px] h-[560px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex-col overflow-hidden animate-slide-up">
            <AIAssistant onClose={() => setAiOpen(false)} />
          </div>
        </>
      )}
    </div>
  )
}
