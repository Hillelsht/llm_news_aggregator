import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ArticleList from './components/ArticleList.jsx'
import ArticleDetail from './components/ArticleDetail.jsx'
import BookmarkList from './components/BookmarkList.jsx'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ArticleList />} />
        <Route path="/articles/:id" element={<ArticleDetail />} />
        <Route path="/bookmarks" element={<BookmarkList />} />
      </Routes>
    </Layout>
  )
}
