import { useState, useEffect } from 'react'
import { getCategories } from '../services/api.js'

export default function CategoryFilter({ activeCategory, onSelect }) {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    getCategories()
      .then(({ data }) => setCategories(data))
      .catch(() => {})
  }, [])

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      <button
        onClick={() => onSelect(null)}
        className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
          !activeCategory
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20'
            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600 shadow-sm'
        }`}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat.slug}
          onClick={() => onSelect(cat.slug)}
          style={
            activeCategory === cat.slug
              ? { backgroundColor: cat.color, borderColor: cat.color, boxShadow: `0 4px 14px -3px ${cat.color}40` }
              : {}
          }
          className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
            activeCategory === cat.slug
              ? 'text-white'
              : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600 shadow-sm'
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  )
}
