import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

export const getArticles = (params) => api.get('/articles', { params })
export const getArticleById = (id) => api.get(`/articles/${id}`)
export const toggleBookmark = (id) => api.patch(`/articles/${id}/bookmark`)
export const fetchNewArticles = () => api.post('/articles/fetch')
export const getCategories = () => api.get('/categories')
export const summarizeArticle = (articleId) => api.post('/ai/summarize', { articleId })
export const categorizeArticle = (articleId) => api.post('/ai/categorize', { articleId })
export const askQuestion = (question) => api.post('/ai/ask', { question })
export const getRecommendations = () => api.post('/ai/recommend')
export const getBookmarkedArticles = () => api.get('/articles', { params: { bookmarked: 'true' } })

export default api
