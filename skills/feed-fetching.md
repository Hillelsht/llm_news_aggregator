# Skill: Feed Fetching

## Sources

| Source | Type | Config location |
|--------|------|-----------------|
| Towards Data Science | RSS | `backend/config/sources.js` |
| MIT Technology Review | RSS | `backend/config/sources.js` |
| Machine Learning Mastery | RSS | `backend/config/sources.js` |
| ArXiv (cs.AI, cs.CL, cs.LG) | Atom XML API | `backend/config/sources.js` |
| HackerNews (Algolia API) | JSON API | `backend/config/sources.js` |
| Reddit (r/MachineLearning, r/LocalLLaMA, r/datascience) | JSON API | `backend/config/sources.js` |

## Adding a New Source

**New RSS feed** — add an entry to `RSS_FEEDS` in `config/sources.js`:
```js
{ url: 'https://example.com/feed', name: 'My Source' }
```

**New API source** — add a new fetch function in `services/feedService.js` following the same pattern (returns array of normalized article objects), then add it to the `Promise.allSettled` call in `fetchAllFeeds`.

## Normalization Schema

Every fetcher returns objects with this shape before insertion:

```js
{
  title:        string,   // max 499 chars
  url:          string,   // unique — used for dedup
  source:       'RSS' | 'ARXIV' | 'HACKERNEWS' | 'REDDIT',
  source_name:  string,   // display name
  content:      string | null,
  authors:      string[],
  published_at: Date | null,
}
```

## Scheduler

Configured in `services/schedulerService.js`. Cron expression `0 */2 * * *` = top of every even hour.

To change frequency, update the cron string. Examples:
- Every hour: `0 * * * *`
- Every 30 min: `*/30 * * * *`
- Every day at midnight: `0 0 * * *`

## Troubleshooting

- **RSS returns 0 articles** — the feed URL may have changed. Check the source site.
- **Reddit returns 403** — the `User-Agent` header is required; Reddit blocks generic requests.
- **ArXiv returns empty** — the Atom XML regex parser is minimal; if ArXiv changes their schema it may break. Consider `fast-xml-parser` for robustness.
- **One source fails silently** — expected. `Promise.allSettled` ensures the other sources still succeed. Check server logs for `fetch failed` messages.
