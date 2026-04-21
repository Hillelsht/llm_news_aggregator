import { query } from '../config/database.js';

export async function findAll() {
  const result = await query('SELECT * FROM categories ORDER BY name');
  return result.rows;
}

export async function findBySlug(slug) {
  const result = await query('SELECT * FROM categories WHERE slug = $1', [slug]);
  return result.rows[0] || null;
}

export async function findById(id) {
  const result = await query('SELECT * FROM categories WHERE id = $1', [id]);
  return result.rows[0] || null;
}
