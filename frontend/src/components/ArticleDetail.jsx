import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getArticleById, toggleBookmark, summarizeArticle, categorizeArticle } from '../services/api.js'

const SOURCE_STYLES = {
  ARXIV:      { bg: 'bg-violet-50', text: 'text-violet-700', dot: 'bg-violet-400' },
  HACKERNEWS: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400' },
  REDDIT:     { bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-400' },
  RSS:        { bg: 'bg-sky-50', text: 'text-sky-700', dot: 'bg-sky-400' },
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export default function ArticleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [summarizing, setSummarizing] = useState(false)
  const [categorizing, setCategorizing] = useState(false)
  const [aiError, setAiError] = useState(null)

  useEffect(() => {
    setLoading(true)
    getArticleById(id)
      .then(({ data }) => setArticle(data))
      .catch((err) => setError(err.response?.status === 404 ? 'Article not found.' : 'Failed to load article.'))
      .finally(() => setLoading(false))
  }, [id])

  async function handleBookmark() {
    const { data } = await toggleBookmark(article.id)
    setArticle((a) => ({ ...a, is_bookmarked: data.is_bookmarked }))
  }

  async function handleSummarize() {
    setSummarizing(true)
    setAiError(null)
    try {
      const { data } = await summarizeArticle(article.id)
      setArticle((a) => ({ ...a, summary: data.summary }))
    } catch (err) {
      setAiError(err.response?.data?.error || 'Summarization failed')
    } finally {
      setSummarizing(false)
    }
  }

  async function handleCategorize() {
    setCategorizing(true)
    setAiError(null)
    try {
      await categorizeArticle(article.id)
      const { data } = await getArticleById(article.id)
      setArticle(data)
    } catch (err) {
      setAiError(err.response?.data?.error || 'Categorization failed')
    } finally {
      setCategorizing(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto flex flex-col gap-5 animate-pulse">
        <div className="h-4 w-16 bg-slate-200 rounded" />
        <div className="h-6 w-full bg-slate-200 rounded" />
        <div className="h-6 w-3/4 bg-slate-200 rounded" />
        <div className="h-40 bg-slate-100 rounded-xl" />
      </div>
    )
  }
  if (error) return <div className="text-center py-20 text-red-500">{error}</div>
  if (!article) return null

  const src = SOURCE_STYLES[article.source] || { bg: 'bg-slate-50', text: 'text-slate-600', dot: 'bg-slate-400' }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="self-start text-sm text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
        Back
      </button>

      {/* Badges */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${src.bg} ${src.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${src.dot}`}></span>
          {article.source_name || article.source}
        </span>
        {article.category_name && (
          <span className="text-xs px-2.5 py-1 rounded-full font-medium text-white shadow-sm" style={{ backgroundColor: article.category_color || '#6b7280' }}>
            {article.category_name}
          </span>
        )}
        <span className="text-xs text-slate-400 ml-auto">{formatDate(article.published_at)}</span>
      </div>

      <h1 className="text-3xl font-bold text-slate-900 leading-tight tracking-tight">{article.title}</h1>

      {article.authors?.length > 0 && (
        <p className="text-sm text-slate-500 -mt-2">By {article.authors.join(', ')}</p>
      )}

      {/* AI action bar */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 flex flex-col sm:flex-row gap-3">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider sm:self-center sm:mr-2">AI Tools</p>
        <button
          onClick={handleSummarize}
          disabled={summarizing || !!article.summary}
          className="flex items-center justify-center gap-2 text-sm px-4 py-2 rounded-lg font-medium transition-all disabled:opacity-40 bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 shadow-sm"
        >
          {summarizing ? (
            <><span className="w-3.5 h-3.5 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></span> Summarizing…</>
          ) : article.summary ? (
            <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg> Summarized</>
          ) : '✨ Summarize with AI'}
        </button>
        <button
          onClick={handleCategorize}
          disabled={categorizing}
          className="flex items-center justify-center gap-2 text-sm px-4 py-2 rounded-lg font-medium transition-all disabled:opacity-40 bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 hover:border-indigo-300 shadow-sm"
        >
          {categorizing ? (
            <><span className="w-3.5 h-3.5 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></span> Categorizing…</>
          ) : '🏷 Auto-categorize'}
        </button>
      </div>

      {aiError && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{aiError}</div>
      )}

      {/* AI Summary card */}
      {article.summary && (
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 rounded-xl p-5 animate-fade-in">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-6 h-6 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 text-xs font-bold">AI</span>
            <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Summary</p>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{article.summary}</p>
        </div>
      )}

      {/* Content */}
      {article.content && (
        <div className="text-slate-700 leading-relaxed text-[15px] whitespace-pre-line">
          {article.content}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-5 py-2.5 rounded-xl hover:shadow-lg hover:shadow-indigo-500/20 transition-all"
        >
          Read Original
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
        </a>
        <button
          onClick={handleBookmark}
          className={`inline-flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-xl border transition-all ${
            article.is_bookmarked
              ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          <svg className="w-4 h-4" fill={article.is_bookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={article.is_bookmarked ? 0 : 1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"/>
          </svg>
          {article.is_bookmarked ? 'Bookmarked' : 'Bookmark'}
        </button>
      </div>
    </div>
  )
}
