# Feature: Article Aggregation

## User Stories

- As a user, I can click "Fetch New" to immediately pull the latest articles from all sources.
- As a user, articles are automatically refreshed every 2 hours without any action required.
- As a user, I can filter articles by category or search by keyword.
- As a user, I can paginate through results (20 articles per page).

## Acceptance Criteria

- `POST /articles/fetch` returns `{ total, new, sources }` within 30 seconds.
- Second fetch returns a lower `new` count (duplicates skipped).
- If one source fails, others still succeed (partial failure resilience).
- Articles from all 4 source types appear in the feed.
- Category filter shows only articles matching the selected category slug.
- Search matches both title and content (case-insensitive).

## Implementation Notes

- Deduplication is done by URL — `ON CONFLICT (url) DO NOTHING` in the INSERT.
- `Promise.allSettled` is used so a failing source never blocks others.
- The scheduler runs independently of HTTP requests via `node-cron`.
- Pagination is implemented at the SQL level (`LIMIT`/`OFFSET`) for efficiency.

## Edge Cases

- **Feed returns no items** — empty array returned, no error.
- **Article URL is null** — filtered out before insert attempt.
- **Title longer than 500 chars** — truncated with `.slice(0, 499)` in the fetcher.
- **Duplicate fetch triggered mid-fetch** — safe; ON CONFLICT handles it.
