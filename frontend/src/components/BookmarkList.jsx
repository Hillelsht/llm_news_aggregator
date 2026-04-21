import { useState, useEffect } from 'react'
import { getBookmarkedArticles } from '../services/api.js'
import ArticleCard from './ArticleCard.jsx'

export default function BookmarkList() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  function load() {
    setLoading(true)
    getBookmarkedArticles()
      .then(({ data }) => setArticles(data.articles || []))
      .catch(() => setError('Could not load bookmarks.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Bookmarks
        </h1>
        {articles.length > 0 && (
          <p className="text-sm text-slate-400 mt-0.5">
            {articles.length} saved article{articles.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200/80 p-5 flex flex-col gap-3">
              <div className="flex gap-2">
                <div className="h-6 w-20 bg-slate-100 rounded-full animate-pulse" />
              </div>
              <div className="h-5 bg-slate-100 rounded animate-pulse w-full" />
              <div className="h-4 bg-slate-50 rounded animate-pulse w-2/3" />
            </div>
          ))}
        </div>
      )}

      {error && <div className="text-red-500 text-sm">{error}</div>}

      {!loading && !error && articles.length === 0 && (
        <div className="text-center py-24">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-slate-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"/>
            </svg>
          </div>
          <p className="font-medium text-slate-500">No bookmarks yet</p>
          <p className="text-sm text-slate-400 mt-1">Bookmark articles to save them here.</p>
        </div>
      )}

      {!loading && articles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((a, i) => (
            <div key={a.id} className="animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
              <ArticleCard article={a} onBookmarkToggle={load} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
