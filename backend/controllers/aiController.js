import { summarizeArticle, categorizeArticle, getRecommendations, answerQuestion } from '../services/aiService.js';

export async function summarize(req, res) {
  const { articleId } = req.body;
  if (!articleId || !Number.isInteger(Number(articleId))) {
    return res.status(400).json({ error: 'articleId is required and must be an integer' });
  }
  const summary = await summarizeArticle(Number(articleId));
  res.json({ summary });
}

export async function categorize(req, res) {
  const { articleId } = req.body;
  if (!articleId || !Number.isInteger(Number(articleId))) {
    return res.status(400).json({ error: 'articleId is required and must be an integer' });
  }
  const result = await categorizeArticle(Number(articleId));
  res.json(result);
}

export async function recommend(req, res) {
  const result = await getRecommendations();
  res.json(result);
}

export async function ask(req, res) {
  const { question } = req.body;
  if (!question?.trim()) {
    return res.status(400).json({ error: 'question is required' });
  }
  const result = await answerQuestion(question);
  res.json(result);
}
