import * as Article from '../models/Article.js';
import * as UserPreference from '../models/UserPreference.js';
import { fetchAllFeeds } from '../services/feedService.js';

export async function getAllArticles(req, res) {
  const { category, source, search, page, bookmarked } = req.query;
  const result = await Article.findAll({ category, source, search, page, bookmarked });
  res.json(result);
}

export async function getArticleById(req, res) {
  const article = await Article.findById(req.params.id);
  if (!article) return res.status(404).json({ error: 'Article not found' });
  UserPreference.updateReadingHistory(req.params.id).catch(() => {});
  res.json(article);
}

export async function fetchNewArticles(req, res) {
  const summary = await fetchAllFeeds();
  res.json(summary);
}

export async function toggleBookmark(req, res) {
  const article = await Article.toggleBookmark(req.params.id);
  if (!article) return res.status(404).json({ error: 'Article not found' });
  res.json(article);
}
