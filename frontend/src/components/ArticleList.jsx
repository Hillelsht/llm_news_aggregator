import { useState, useEffect } from 'react'
import { getArticles } from '../services/api.js'
import ArticleCard from './ArticleCard.jsx'
import CategoryFilter from './CategoryFilter.jsx'
import SearchBar from './SearchBar.jsx'

export default function ArticleList() {
  const [articles, setArticles] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [category, setCategory] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getArticles({ category, search: search || undefined, page })
      .then(({ data }) => {
        setArticles(data.articles)
        setTotal(data.total)
        setTotalPages(data.totalPages)
      })
      .catch(() => setError('Could not load articles. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [category, search, page])

  function handleCategorySelect(slug) {
    setCategory(slug)
    setPage(1)
  }

  function handleSearch(q) {
    setSearch(q)
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Latest Articles
          </h1>
          {total > 0 && (
            <p className="text-sm text-slate-400 mt-0.5">
              {total} article{total !== 1 ? 's' : ''} from all sources
            </p>
          )}
        </div>
        <SearchBar onSearch={handleSearch} />
      </div>

      <CategoryFilter activeCategory={category} onSelect={handleCategorySelect} />

      {/* Skeleton loading */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200/80 p-5 flex flex-col gap-3">
              <div className="flex gap-2">
                <div className="h-6 w-20 bg-slate-100 rounded-full animate-pulse" />
                <div className="h-6 w-16 bg-slate-100 rounded-full animate-pulse" />
              </div>
              <div className="h-5 bg-slate-100 rounded animate-pulse w-full" />
              <div className="h-5 bg-slate-100 rounded animate-pulse w-3/4" />
              <div className="h-4 bg-slate-50 rounded animate-pulse w-full mt-1" />
              <div className="h-4 bg-slate-50 rounded animate-pulse w-2/3" />
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 text-sm flex items-center gap-3">
          <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/></svg>
          {error}
        </div>
      )}

      {!loading && !error && articles.length === 0 && (
        <div className="text-center text-slate-400 py-20">
          <p className="text-5xl mb-4 opacity-40">📭</p>
          <p className="font-medium text-slate-500">No articles found</p>
          <p className="text-sm mt-1">Try adjusting your filters or search terms.</p>
        </div>
      )}

      {!loading && !error && articles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((a, i) => (
            <div key={a.id} className="animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
              <ArticleCard article={a} />
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm font-medium border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-50 hover:border-slate-300 transition-all text-slate-600"
          >
            ← Previous
          </button>
          <div className="flex items-center gap-1 mx-2">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                  page === i + 1
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {i + 1}
              </button>
            )).slice(Math.max(0, page - 3), page + 2)}
          </div>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 text-sm font-medium border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-50 hover:border-slate-300 transition-all text-slate-600"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}
