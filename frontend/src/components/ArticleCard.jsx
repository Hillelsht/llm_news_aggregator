import { Link } from 'react-router-dom'
import { toggleBookmark } from '../services/api.js'
import { useState } from 'react'

const SOURCE_STYLES = {
  ARXIV:      { bg: 'bg-violet-50', text: 'text-violet-700', dot: 'bg-violet-400' },
  HACKERNEWS: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400' },
  REDDIT:     { bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-400' },
  RSS:        { bg: 'bg-sky-50', text: 'text-sky-700', dot: 'bg-sky-400' },
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function ArticleCard({ article, onBookmarkToggle }) {
  const [bookmarked, setBookmarked] = useState(article.is_bookmarked)
  const [loading, setLoading] = useState(false)
  const src = SOURCE_STYLES[article.source] || { bg: 'bg-slate-50', text: 'text-slate-600', dot: 'bg-slate-400' }

  async function handleBookmark(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await toggleBookmark(article.id)
      setBookmarked(data.is_bookmarked)
      onBookmarkToggle?.()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="group bg-white rounded-xl border border-slate-200/80 p-5 flex flex-col gap-3 hover:shadow-lg hover:shadow-slate-200/50 hover:-translate-y-0.5 transition-all duration-200">
      {/* Top row: badges + bookmark */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex gap-2 flex-wrap items-center">
          <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${src.bg} ${src.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${src.dot}`}></span>
            {article.source_name || article.source}
          </span>
          {article.category_name && (
            <span
              className="text-xs px-2.5 py-1 rounded-full font-medium text-white shadow-sm"
              style={{ backgroundColor: article.category_color || '#6b7280' }}
            >
              {article.category_name}
            </span>
          )}
          {article.summary && (
            <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium bg-emerald-50 text-emerald-700">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v4a1 1 0 002 0V7zm-1 8a1 1 0 100-2 1 1 0 000 2z"/></svg>
              AI
            </span>
          )}
        </div>
        <button
          onClick={handleBookmark}
          disabled={loading}
          className={`shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-all disabled:opacity-40 ${
            bookmarked
              ? 'bg-indigo-50 text-indigo-600'
              : 'text-slate-300 hover:text-indigo-500 hover:bg-indigo-50'
          }`}
          title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
        >
          <svg className="w-5 h-5" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={bookmarked ? 0 : 1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"/>
          </svg>
        </button>
      </div>

      {/* Title */}
      <Link
        to={`/articles/${article.id}`}
        className="font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-indigo-600 transition-colors"
      >
        {article.title}
      </Link>

      {/* Snippet */}
      {(article.summary || article.content) && (
        <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed">
          {article.summary || article.content}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100">
        <span className="text-xs text-slate-400">{formatDate(article.published_at)}</span>
        <Link
          to={`/articles/${article.id}`}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors"
        >
          Read more
          <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
        </Link>
      </div>
    </div>
  )
}
