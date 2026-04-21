import { query } from '../config/database.js';

const BASE_SELECT = `
  SELECT
    a.id, a.title, a.url, a.source, a.source_name,
    a.content, a.summary, a.authors,
    a.published_at, a.fetched_at, a.is_bookmarked,
    a.category_id,
    c.name  AS category_name,
    c.slug  AS category_slug,
    c.color AS category_color
  FROM articles a
  LEFT JOIN categories c ON a.category_id = c.id
`;

export async function findAll({ category, source, search, page = 1, limit = 20, bookmarked } = {}) {
  const conditions = [];
  const params = [];

  if (category) {
    params.push(category);
    conditions.push(`c.slug = $${params.length}`);
  }
  if (source) {
    params.push(source.toUpperCase());
    conditions.push(`a.source = $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(a.title ILIKE $${params.length} OR a.content ILIKE $${params.length})`);
  }
  if (bookmarked === 'true') {
    conditions.push(`a.is_bookmarked = true`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countResult = await query(
    `SELECT COUNT(*) FROM articles a LEFT JOIN categories c ON a.category_id = c.id ${where}`,
    params
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const offset = (page - 1) * limit;
  params.push(limit, offset);

  const result = await query(
    `${BASE_SELECT} ${where} ORDER BY a.published_at DESC NULLS LAST LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return {
    articles: result.rows,
    total,
    page: parseInt(page, 10),
    totalPages: Math.ceil(total / limit),
  };
}

export async function findById(id) {
  const result = await query(`${BASE_SELECT} WHERE a.id = $1`, [id]);
  return result.rows[0] || null;
}

export async function create({ title, url, source, source_name, content, category_id, authors, published_at }) {
  const result = await query(
    `INSERT INTO articles (title, url, source, source_name, content, category_id, authors, published_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (url) DO NOTHING
     RETURNING id`,
    [title, url, source, source_name, content, category_id, authors, published_at]
  );
  return result.rows[0] || null;
}

export async function toggleBookmark(id) {
  const result = await query(
    `UPDATE articles SET is_bookmarked = NOT is_bookmarked WHERE id = $1
     RETURNING id, is_bookmarked`,
    [id]
  );
  return result.rows[0] || null;
}

export async function getBookmarked() {
  const result = await query(
    `${BASE_SELECT} WHERE a.is_bookmarked = true ORDER BY a.published_at DESC NULLS LAST`
  );
  return result.rows;
}
