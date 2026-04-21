# API Reference

Base URL: `http://localhost:5000`

---

## Articles

### GET /articles

List articles with optional filtering and pagination.

**Query params:**
| Param | Type | Description |
|-------|------|-------------|
| category | string | Category slug (e.g. `llm`, `mlops`) |
| source | string | `ARXIV`, `HACKERNEWS`, `REDDIT`, `RSS` |
| search | string | Searches title and content (ILIKE) |
| page | integer | Page number (default: 1) |
| bookmarked | `"true"` | Return only bookmarked articles |

**Response:**
```json
{
  "articles": [...],
  "total": 47,
  "page": 1,
  "totalPages": 3
}
```

---

### GET /articles/:id

**Response:** single article object with joined category fields.

**Errors:** `404` if not found, `400` if id is not a positive integer.

---

### POST /articles/fetch

Triggers immediate feed refresh from all sources.

**Response:**
```json
{ "total": 45, "new": 12, "sources": { "rss": 10, "arxiv": 15, "hackernews": 10, "reddit": 10 } }
```

---

### PATCH /articles/:id/bookmark

Toggles the `is_bookmarked` flag.

**Response:**
```json
{ "id": 5, "is_bookmarked": true }
```

---

## Categories

### GET /categories

**Response:** array of `{ id, name, slug, color }`.

---

## AI Endpoints

All AI endpoints share a rate limit of **10 requests/minute per IP**. Exceeding returns `429`.

### POST /ai/summarize

**Body:** `{ "articleId": 1 }`

Calls Bedrock, stores result in `articles.summary`, returns it.

**Response:** `{ "summary": "..." }`

**Errors:** `400` if articleId missing/invalid, `404` if article not found.

---

### POST /ai/categorize

**Body:** `{ "articleId": 1 }`

Classifies article into one of the seeded categories, updates `articles.category_id`.

**Response:** `{ "slug": "llm", "categoryId": 1 }`

---

### POST /ai/recommend

No body required. Uses reading history from `user_preferences`.

**Response:**
```json
{
  "recommendations": [
    {
      "id": 12,
      "title": "...",
      "reason": "Matches your interest in transformer architectures.",
      "category_name": "LLM",
      "category_color": "#6366f1",
      "published_at": "2024-02-10T09:00:00Z"
    }
  ]
}
```

---

### POST /ai/ask

**Body:** `{ "question": "What are the latest trends in LLM research?" }`

Answers from the 10 most recent articles in the DB. Citations use `[ID:X]` format.

**Response:**
```json
{
  "answer": "Recent articles highlight ... [ID:5] and ... [ID:12].",
  "articleCount": 10
}
```
