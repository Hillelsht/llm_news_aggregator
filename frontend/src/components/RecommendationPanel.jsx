import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getRecommendations } from '../services/api.js'

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function RecommendationPanel() {
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  function load() {
    setLoading(true)
    setError(null)
    getRecommendations()
      .then(({ data }) => setRecommendations(data.recommendations || []))
      .catch(() => setError('Could not load recommendations.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
            <span className="text-xs">✨</span>
          </div>
          <p className="font-semibold text-white text-sm">Recommended for You</p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="text-xs text-indigo-200 hover:text-white disabled:opacity-40 transition-colors"
        >
          ⟳ Refresh
        </button>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {loading && (
          [...Array(3)].map((_, i) => (
            <div key={i} className="flex flex-col gap-2 p-3 bg-slate-50 rounded-xl animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-full" />
              <div className="h-3 bg-slate-100 rounded w-3/4" />
            </div>
          ))
        )}

        {error && <p className="text-sm text-red-500 text-center py-2">{error}</p>}

        {!loading && !error && recommendations.length === 0 && (
          <div className="text-center py-6">
            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-2">
              <span className="text-lg opacity-50">📚</span>
            </div>
            <p className="text-xs text-slate-400">Read a few articles to get personalized picks.</p>
          </div>
        )}

        {!loading && recommendations.map((rec, i) => (
          <Link
            key={rec.id}
            to={`/articles/${rec.id}`}
            className="group block bg-slate-50/50 border border-slate-100 rounded-xl p-3.5 hover:bg-white hover:border-indigo-200 hover:shadow-sm transition-all animate-fade-in"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <p className="text-sm font-medium text-slate-800 line-clamp-2 leading-snug group-hover:text-indigo-600 transition-colors">
              {rec.title}
            </p>
            <p className="text-xs text-indigo-500 line-clamp-2 mt-1.5 leading-relaxed">{rec.reason}</p>
            <div className="flex items-center gap-2 mt-2">
              {rec.category_name && (
                <span className="text-[10px] px-2 py-0.5 rounded-full text-white font-medium" style={{ backgroundColor: rec.category_color || '#6b7280' }}>
                  {rec.category_name}
                </span>
              )}
              <span className="text-[10px] text-slate-400">{formatDate(rec.published_at)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
