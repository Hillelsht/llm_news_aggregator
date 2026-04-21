import { query } from '../config/database.js';

export async function getOrCreate() {
  const existing = await query('SELECT * FROM user_preferences ORDER BY id LIMIT 1');
  if (existing.rows[0]) return existing.rows[0];

  const result = await query(
    `INSERT INTO user_preferences (preferred_categories, preferred_sources, reading_history)
     VALUES ($1, $2, $3) RETURNING *`,
    [[], [], []]
  );
  return result.rows[0];
}

export async function updateReadingHistory(articleId) {
  const prefs = await getOrCreate();
  const history = prefs.reading_history || [];
  if (history.includes(articleId)) return prefs;

  const updated = [articleId, ...history].slice(0, 50);
  const result = await query(
    'UPDATE user_preferences SET reading_history = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
    [updated, prefs.id]
  );
  return result.rows[0];
}

export async function updatePreferences(data) {
  const prefs = await getOrCreate();
  const result = await query(
    `UPDATE user_preferences
     SET preferred_categories = COALESCE($1, preferred_categories),
         preferred_sources     = COALESCE($2, preferred_sources),
         updated_at            = NOW()
     WHERE id = $3 RETURNING *`,
    [data.preferred_categories || null, data.preferred_sources || null, prefs.id]
  );
  return result.rows[0];
}
