# Feature: Personalized Recommendations

## Personalization Logic

Reading history is tracked automatically: every `GET /articles/:id` call appends the article ID to `user_preferences.reading_history` (capped at 50 most recent). No login required — there's a single shared user preference row.

When `POST /ai/recommend` is called:
1. Fetch the user's `reading_history` and `preferred_categories` from the DB.
2. Fetch the 30 most recent articles the user hasn't read yet.
3. Build a prompt listing the unread articles + user context.
4. Ask Claude to pick the 5 best matches and explain why.
5. Fetch full article data for the returned IDs and enrich with reasons.

## Data Used

- `reading_history` — article IDs viewed (last 50)
- `preferred_categories` — can be set via `PATCH /preferences` (not yet exposed in UI)
- Recent articles (last 30 by `published_at`) excluding already-read

## Improvement Ideas

- Add explicit thumbs up/down feedback to improve preference signal.
- Use article categories from reading history to infer interests automatically.
- Switch from recency-based context to vector similarity (embed articles, find nearest to user interest centroid).
- Expose a UI control to set `preferred_categories`.
