import { invokeModel } from '../config/bedrock.js';
import { query } from '../config/database.js';
import * as UserPreference from '../models/UserPreference.js';

export async function summarizeArticle(articleId) {
  const result = await query('SELECT title, content FROM articles WHERE id = $1', [articleId]);
  const article = result.rows[0];
  if (!article) throw Object.assign(new Error('Article not found'), { status: 404 });

  const text = article.content || article.title;
  const prompt = `Summarize the following article in 2-3 concise sentences. Focus on the key findings or main point. Return only the summary, no preamble.

Title: ${article.title}
Content: ${text}`;

  const summary = await invokeModel(prompt);
  await query('UPDATE articles SET summary = $1 WHERE id = $2', [summary.trim(), articleId]);
  return summary.trim();
}

export async function categorizeArticle(articleId) {
  const result = await query(
    `SELECT a.title, a.content,
            array_agg(c.name) AS category_names,
            array_agg(c.slug) AS category_slugs
     FROM articles a CROSS JOIN categories c
     WHERE a.id = $1 GROUP BY a.title, a.content`,
    [articleId]
  );
  const row = result.rows[0];
  if (!row) throw Object.assign(new Error('Article not found'), { status: 404 });

  const categoriesList = row.category_names
    .map((name, i) => `- ${name} (slug: ${row.category_slugs[i]})`)
    .join('\n');

  const prompt = `You are a classifier for an AI/ML news aggregator. Given an article, choose the single best category.

Categories:
${categoriesList}

Article title: ${row.title}
Article content: ${(row.content || '').slice(0, 500)}

Respond with ONLY the slug of the best matching category. Nothing else.`;

  const slug = (await invokeModel(prompt)).trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  const catResult = await query('SELECT id FROM categories WHERE slug = $1', [slug]);
  if (!catResult.rows[0]) throw new Error(`Model returned unknown category: ${slug}`);

  const categoryId = catResult.rows[0].id;
  await query('UPDATE articles SET category_id = $1 WHERE id = $2', [categoryId, articleId]);
  return { slug, categoryId };
}

export async function getRecommendations() {
  const prefs = await UserPreference.getOrCreate();
  const history = prefs.reading_history || [];

  // Fetch recent articles for context (exclude already-read ones)
  const recent = await query(
    `SELECT a.id, a.title, a.source, c.name AS category_name
     FROM articles a LEFT JOIN categories c ON a.category_id = c.id
     WHERE a.id != ALL($1)
     ORDER BY a.published_at DESC NULLS LAST LIMIT 30`,
    [history.length ? history : [0]]
  );

  if (recent.rows.length === 0) return { recommendations: [] };

  const articleList = recent.rows
    .map((a) => `ID:${a.id} | ${a.category_name || 'Uncategorized'} | ${a.title}`)
    .join('\n');

  const historyContext = history.length
    ? `The user has already read article IDs: ${history.slice(0, 10).join(', ')}.`
    : 'The user has not read any articles yet.';

  const prompt = `You are a news recommendation engine for an AI/ML aggregator.

${historyContext}
Preferred categories: ${prefs.preferred_categories?.join(', ') || 'none set'}.

Available articles:
${articleList}

Pick the 5 best articles to recommend. For each, give a one-sentence reason.
Respond in this exact JSON format with no other text:
[
  {"id": 123, "reason": "..."},
  {"id": 456, "reason": "..."}
]`;

  const raw = await invokeModel(prompt);

  let recommendations;
  try {
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    recommendations = JSON.parse(jsonMatch ? jsonMatch[0] : raw);
  } catch {
    return { recommendations: [] };
  }

  // Fetch full article data for recommended IDs
  const ids = recommendations.map((r) => r.id).filter(Number.isInteger);
  if (ids.length === 0) return { recommendations: [] };

  const articles = await query(
    `SELECT a.id, a.title, a.url, a.source, a.source_name, a.published_at,
            c.name AS category_name, c.color AS category_color
     FROM articles a LEFT JOIN categories c ON a.category_id = c.id
     WHERE a.id = ANY($1)`,
    [ids]
  );

  const articleMap = Object.fromEntries(articles.rows.map((a) => [a.id, a]));
  const enriched = recommendations
    .filter((r) => articleMap[r.id])
    .map((r) => ({ ...articleMap[r.id], reason: r.reason }));

  return { recommendations: enriched };
}

export async function answerQuestion(question) {
  if (!question?.trim()) throw Object.assign(new Error('question is required'), { status: 400 });

  // Pass the 10 most recent articles as context
  const recent = await query(
    `SELECT a.id, a.title, a.url, a.content, a.summary, c.name AS category_name
     FROM articles a LEFT JOIN categories c ON a.category_id = c.id
     ORDER BY a.published_at DESC NULLS LAST LIMIT 10`
  );

  const context = recent.rows
    .map((a) => `[ID:${a.id}] "${a.title}" (${a.category_name || 'Uncategorized'})\n${a.summary || a.content || ''}`)
    .join('\n\n---\n\n');

  const prompt = `You are an AI assistant for an LLM/Data Science news aggregator. Answer the user's question using the article summaries below as your knowledge base. Cite articles by referencing their ID like [ID:123].

ARTICLES:
${context}

USER QUESTION: ${question}

Provide a helpful, concise answer. If you cite articles, use [ID:X] format so they can be linked.`;

  const answer = await invokeModel(prompt);
  return { answer: answer.trim(), articleCount: recent.rows.length };
}
