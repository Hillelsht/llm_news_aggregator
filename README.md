# AI-Powered LLM & Data Science News Aggregator

A production-quality, full-stack news aggregation platform that collects articles from RSS feeds, ArXiv, HackerNews, and Reddit — enhanced with AI-powered summarization, categorization, personalized recommendations, and a conversational Q&A assistant, all powered by AWS Bedrock (Claude).

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [News Sources](#news-sources)
- [API Reference](#api-reference)
- [AI Capabilities](#ai-capabilities)
- [Frontend Components](#frontend-components)
- [Database Schema](#database-schema)
- [Project Structure](#project-structure)
- [Design Decisions](#design-decisions)
- [Troubleshooting](#troubleshooting)

---

## Overview

This application addresses a real-world problem: keeping up with the rapidly evolving LLM and Data Science landscape. Rather than manually checking multiple sources daily, this aggregator:

1. **Collects** articles from 6+ sources across 4 different formats (RSS, Atom XML, JSON APIs)
2. **Normalizes** them into a unified schema regardless of origin
3. **Enhances** them with AI-generated summaries and auto-categorization
4. **Personalizes** the experience with reading-history-based recommendations
5. **Enables Q&A** so users can ask natural language questions about the collected articles

The system runs on a 3-tier architecture (React → Express → PostgreSQL) with AWS Bedrock as the AI backend.

---

## Key Features

### Article Aggregation
- Pulls articles from **RSS feeds**, **ArXiv**, **HackerNews (Algolia API)**, and **Reddit**
- Automatic deduplication by URL (`INSERT ... ON CONFLICT DO NOTHING`)
- Scheduled refresh every 2 hours via `node-cron`
- Manual refresh available via the "Refresh feeds" button or `POST /articles/fetch`
- Partial failure resilience — if one source goes down, the rest still succeed (`Promise.allSettled`)

### Filtering, Search & Pagination
- Filter by 6 categories: LLM, Computer Vision, Reinforcement Learning, MLOps, NLP, Research
- Filter by source type: ArXiv, HackerNews, Reddit, RSS
- Full-text search across article titles and content (PostgreSQL `ILIKE`)
- Server-side pagination with `LIMIT`/`OFFSET` (20 articles per page)

### Bookmarks
- Toggle bookmark on any article from the card or detail view
- Dedicated `/bookmarks` view with the same responsive grid layout
- Persistent server-side storage (not browser-only)

### AI Summarization
- One-click "Summarize with AI" button on any article detail page
- Generates a 2–3 sentence summary via AWS Bedrock (Claude)
- Summary is persisted to the database — subsequent loads serve from cache, not Bedrock
- Articles with summaries display an "AI" badge in the card grid

### AI Categorization
- "Auto-categorize" button assigns the best-matching category from the existing taxonomy
- The model receives all valid category slugs and is constrained to return only one
- Response is sanitized and validated before updating the database

### Personalized Recommendations
- Sidebar panel powered by Claude that suggests 5 articles tailored to reading history
- Each recommendation includes a one-sentence reasoning explaining why it was chosen
- Reading history tracked automatically (every article detail view records the article ID)
- Refresh button to regenerate recommendations on demand

### Q&A Assistant
- Floating chat panel (desktop: side panel, mobile: fullscreen overlay)
- Uses a simplified RAG approach: the 10 most recent articles are passed as context to Claude
- Responses include `[ID:X]` citations that render as clickable links to the referenced articles
- Suggested starter questions for first-time users
- Animated typing indicator with bouncing dots during AI response

### Responsive Design
- Mobile-first Tailwind CSS with breakpoints at `sm:`, `md:`, `lg:`
- 1-column (mobile) → 2-column (tablet) → 3-column (desktop) article grid
- Hamburger navigation drawer on mobile
- Fullscreen AI assistant on mobile, floating panel on desktop
- 44×44px minimum touch targets on all interactive elements (WCAG compliant)

---

## Architecture

```
┌─────────────────────────────────────────┐
│             React Frontend              │  Port 5173 (Vite dev server)
│  ArticleList · ArticleDetail            │
│  AIAssistant · RecommendationPanel      │
│  BookmarkList · CategoryFilter          │
└──────────────────┬──────────────────────┘
                   │ HTTP (Axios → REST API)
┌──────────────────▼──────────────────────┐
│          Node.js / Express 5            │  Port 5000
│  Routes → Controllers → Services       │
│  Middleware: validation, rateLimiter    │
│  Scheduler: node-cron (every 2 hours)  │
└───────┬──────────────────────┬──────────┘
        │ pg.Pool (pooled)     │ AWS SDK v3
┌───────▼───────┐     ┌────────▼──────────┐
│  PostgreSQL   │     │   AWS Bedrock     │
│  articles     │     │   Claude model    │
│  categories   │     │   (InvokeModel)   │
│  user_prefs   │     └───────────────────┘
└───────────────┘
```

**Data flow for feed ingestion:**
```
POST /articles/fetch
  → feedService.fetchAllFeeds()
    → Promise.allSettled([fetchRSS, fetchArxiv, fetchHN, fetchReddit])
    → normalize all response shapes → unified article objects
    → deduplicate by URL (in-memory Set)
    → INSERT ... ON CONFLICT (url) DO NOTHING (per article)
  ← { total: 45, new: 12, sources: { rss: 10, arxiv: 15, ... } }
```

**Data flow for AI Q&A (simplified RAG):**
```
POST /ai/ask { question }
  → rateLimiter middleware (10 req/min per IP)
  → fetch 10 most recent articles from DB
  → build prompt: [article context] + [user question]
  → InvokeModel → Claude
  → return answer with [ID:X] citations
  → frontend parses [ID:X] tokens into clickable <Link> components
```

---

## Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Frontend | React | 19.x | UI framework |
| Frontend | React Router | 7.x | Client-side routing |
| Frontend | Axios | 1.x | HTTP client |
| Frontend | Tailwind CSS | 4.x | Utility-first styling |
| Frontend | Vite | 8.x | Build tool / dev server |
| Backend | Node.js | 20+ | Runtime |
| Backend | Express | 5.x | HTTP framework |
| Backend | pg | 8.x | PostgreSQL client |
| Backend | rss-parser | 3.x | RSS/Atom feed parsing |
| Backend | node-cron | 4.x | Scheduled job runner |
| AI | @aws-sdk/client-bedrock-runtime | 3.x | AWS Bedrock SDK |
| AI | Claude (Haiku 4.5) | — | LLM for all AI features |
| Database | PostgreSQL | 15+ | Relational data store |

---

## Prerequisites

- **Node.js 20+** — check with `node --version`
- **PostgreSQL** — running locally, check with `psql --version`
- **AWS account** with:
  - IAM credentials (access key + secret, or temporary STS credentials with session token)
  - `bedrock:InvokeModel` permission (or `AmazonBedrockFullAccess` policy)
  - Claude model enabled in AWS Bedrock console (region: us-east-1)

---

## Installation & Setup

### 1. Database

```bash
# Create the database
createdb news_aggregator

# Apply schema (tables + indexes)
psql -d news_aggregator -f database/schema.sql

# Load seed data (6 categories + 10 sample articles)
psql -d news_aggregator -f database/seed.sql

# Verify
psql -d news_aggregator -c "SELECT count(*) FROM articles;"
# → 10
psql -d news_aggregator -c "SELECT name FROM categories ORDER BY name;"
# → Computer Vision, LLM, MLOps, NLP, Reinforcement Learning, Research
```

### 2. Backend

```bash
cd backend
npm install
```

Create a `.env` file (see [Environment Variables](#environment-variables) below).

### 3. Frontend

```bash
cd frontend
npm install
```

The frontend expects the backend at `http://localhost:5000` (configured in `frontend/.env`).

---

## Environment Variables

### `backend/.env`

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `5000` | Express server port |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `AWS_REGION` | Yes | `us-east-1` | AWS region for Bedrock |
| `AWS_ACCESS_KEY_ID` | Yes | — | IAM access key (starts with `AKIA` for permanent, `ASIA` for temporary) |
| `AWS_SECRET_ACCESS_KEY` | Yes | — | IAM secret key |
| `AWS_SESSION_TOKEN` | Conditional | — | Required only if using temporary STS credentials (`ASIA*` keys) |
| `BEDROCK_MODEL_ID` | Yes | — | Bedrock model ID (e.g., `us.anthropic.claude-haiku-4-5-20251001-v1:0`) |

Example:
```env
PORT=5000
DATABASE_URL=postgresql://localhost:5432/news_aggregator
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
BEDROCK_MODEL_ID=us.anthropic.claude-haiku-4-5-20251001-v1:0
```

### `frontend/.env`

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:5000` | Backend API base URL |

---

## Running the Application

```bash
# Terminal 1 — Backend
cd backend
npm start
# → "Server running on port 5000"
# → "[scheduler] Initialized — feeds will refresh every 2 hours"

# Terminal 2 — Frontend
cd frontend
npm run dev
# → Local: http://localhost:5173
```

### Quick verification

```bash
# Health check (backend + DB connection)
curl http://localhost:5000/health
# → {"status":"ok","db":"connected"}

# Fetch real articles from all sources
curl -X POST http://localhost:5000/articles/fetch
# → {"total":45,"new":45,"sources":{"rss":10,"arxiv":20,"hackernews":10,"reddit":5}}

# List articles
curl http://localhost:5000/articles | python3 -m json.tool | head -20

# Test AI summarization
curl -X POST http://localhost:5000/ai/summarize \
  -H "Content-Type: application/json" \
  -d '{"articleId": 1}'
# → {"summary":"...2-3 sentence summary..."}
```

---

## News Sources

| Source | Type | URL / Config | Articles per fetch |
|--------|------|-------------|-------------------|
| Towards Data Science | RSS | `https://towardsdatascience.com/feed` | ~10 |
| MIT Technology Review | RSS | `https://www.technologyreview.com/feed/` | ~10 |
| Machine Learning Mastery | RSS | `https://machinelearningmastery.com/feed/` | ~10 |
| ArXiv (cs.AI, cs.CL, cs.LG) | Atom XML | ArXiv API query | 20 |
| HackerNews | JSON (Algolia) | `hn.algolia.com/api/v1/search_by_date` | 15 |
| Reddit | JSON | r/MachineLearning, r/LocalLLaMA, r/datascience | ~10 each |

Sources are configured in `backend/config/sources.js`. To add a new RSS feed, append to the `RSS_FEEDS` array. To add a new API source, create a fetch function in `feedService.js` and add it to the `Promise.allSettled` call in `fetchAllFeeds`.

---

## API Reference

### Articles

| Method | Path | Query Params | Description |
|--------|------|-------------|-------------|
| `GET` | `/articles` | `category`, `source`, `search`, `page`, `bookmarked` | List with filtering + pagination |
| `GET` | `/articles/:id` | — | Single article with joined category data |
| `POST` | `/articles/fetch` | — | Trigger immediate feed refresh from all sources |
| `PATCH` | `/articles/:id/bookmark` | — | Toggle `is_bookmarked` flag |

#### `GET /articles` query parameters

| Param | Type | Example | Description |
|-------|------|---------|-------------|
| `category` | string | `llm`, `mlops` | Filter by category slug |
| `source` | string | `ARXIV`, `HACKERNEWS`, `REDDIT`, `RSS` | Filter by source type |
| `search` | string | `transformer` | Case-insensitive search on title + content |
| `page` | integer | `2` | Page number (default: 1, 20 per page) |
| `bookmarked` | `"true"` | `true` | Return only bookmarked articles |

**Response:**
```json
{
  "articles": [
    {
      "id": 1,
      "title": "Attention Is All You Need — Revisited",
      "url": "https://arxiv.org/abs/1706.03762",
      "source": "ARXIV",
      "source_name": "arXiv",
      "content": "The transformer architecture...",
      "summary": "AI-generated summary here...",
      "authors": ["Ashish Vaswani", "Noam Shazeer"],
      "published_at": "2024-01-15T10:00:00.000Z",
      "fetched_at": "2024-02-10T12:00:00.000Z",
      "is_bookmarked": false,
      "category_id": 1,
      "category_name": "LLM",
      "category_slug": "llm",
      "category_color": "#6366f1"
    }
  ],
  "total": 47,
  "page": 1,
  "totalPages": 3
}
```

### Categories

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/categories` | List all categories (`id`, `name`, `slug`, `color`) |

### AI Endpoints

All AI endpoints are rate-limited to **10 requests per minute per IP address**. Exceeding this returns `429 Too Many Requests`.

| Method | Path | Body | Description |
|--------|------|------|-------------|
| `POST` | `/ai/summarize` | `{ "articleId": 1 }` | Generate and persist an AI summary |
| `POST` | `/ai/categorize` | `{ "articleId": 1 }` | Auto-classify into a category |
| `POST` | `/ai/recommend` | — | Get 5 personalized recommendations |
| `POST` | `/ai/ask` | `{ "question": "..." }` | Natural language Q&A over articles |

#### `POST /ai/summarize`

Sends the article's title and content to Claude with a summarization prompt. The summary is saved to `articles.summary` — subsequent reads serve from the database (no repeated Bedrock calls). Returns `400` if `articleId` is missing, `404` if the article doesn't exist.

#### `POST /ai/categorize`

Sends article title + first 500 characters of content to Claude along with the full list of valid category slugs. The model returns a single slug, which is validated against the database before updating. Returns the assigned category slug and ID.

#### `POST /ai/recommend`

Uses the user's reading history (tracked automatically when viewing article detail pages) and the 30 most recent unread articles to generate 5 recommendations. Each recommendation includes the article data plus a `reason` string explaining the AI's reasoning.

```json
{
  "recommendations": [
    {
      "id": 12,
      "title": "Mistral 7B: A Local LLM That Punches Above Its Weight",
      "reason": "Based on your interest in open-source language models and efficient inference.",
      "category_name": "LLM",
      "category_color": "#6366f1",
      "source_name": "r/LocalLLaMA",
      "published_at": "2024-02-08T17:00:00.000Z"
    }
  ]
}
```

#### `POST /ai/ask`

Implements a simplified RAG (Retrieval-Augmented Generation) approach: fetches the 10 most recent articles, injects them as context into the prompt, and instructs Claude to answer the question using only the provided articles. Citations use `[ID:X]` format, which the frontend parses into clickable links.

```json
{
  "answer": "Recent articles highlight several trends. Open-source models like Llama 2 [ID:3] are closing the gap with proprietary options, while efficient inference techniques such as sliding window attention in Mistral 7B [ID:9] make local deployment practical.",
  "articleCount": 10
}
```

---

## AI Capabilities

### Prompt Engineering Strategies

| Feature | Strategy | Why |
|---------|----------|-----|
| Summarization | Open-ended with length constraint ("2-3 sentences, no preamble") | Allows natural language; short constraint keeps output consistent |
| Categorization | Closed-set classification ("respond with ONLY the slug") | Constraining output format eliminates parsing ambiguity |
| Recommendations | Structured JSON output with regex extraction | Model may add preamble; regex `\[[\s\S]*\]` extracts the JSON array reliably |
| Q&A | RAG with citation format instruction (`[ID:X]`) | Grounds answers in real articles; citations enable linking |

### Model Configuration

The Bedrock client is configured in `backend/config/bedrock.js`. All AI features call the shared `invokeModel(prompt)` helper, which:

1. Wraps the prompt in the Anthropic Messages API format (`anthropic_version`, `messages`, `max_tokens`)
2. Sends via `InvokeModelCommand` to Bedrock
3. Parses the response and returns the raw text

To switch models (e.g., from Haiku to Sonnet for higher quality), change `BEDROCK_MODEL_ID` in `.env`. No code changes needed.

### Rate Limiting

An in-memory sliding-window rate limiter (`backend/middleware/rateLimiter.js`) protects all `/ai/*` endpoints at 10 requests per minute per IP. This prevents:
- Accidental runaway costs from rapid-fire AI calls
- UI bugs that could trigger request loops
- Basic abuse from unauthenticated users

---

## Frontend Components

| Component | Description |
|-----------|-------------|
| `Layout.jsx` | App shell — gradient header, nav, footer, sidebar, floating AI button, hamburger menu |
| `ArticleList.jsx` | Main feed view — fetches articles with filters, renders responsive grid, pagination |
| `ArticleCard.jsx` | Individual article card — source/category badges, bookmark toggle, hover lift animation |
| `ArticleDetail.jsx` | Full article view — metadata, AI tools bar, summary card, external link, bookmark |
| `CategoryFilter.jsx` | Horizontal scrollable filter chips with active color glow |
| `SearchBar.jsx` | Debounced (300ms) search input with search icon and clear button |
| `AIAssistant.jsx` | Chat-style Q&A panel — starter questions, message history, citation parsing, typing indicator |
| `RecommendationPanel.jsx` | Sidebar with personalized article recommendations + AI reasoning |
| `BookmarkList.jsx` | Bookmarked articles grid with empty state |

### Responsive Breakpoints

| Width | Layout |
|-------|--------|
| < 640px (mobile) | 1-column grid, hamburger menu, fullscreen AI overlay, stacked metadata |
| 640–767px (sm) | Minor adjustments (search bar width, header spacing) |
| 768–1023px (md) | 2-column grid, inline nav, no hamburger |
| 1024+ (lg) | 3-column grid, recommendation sidebar visible |

---

## Database Schema

### `categories`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `SERIAL` | Primary key |
| `name` | `VARCHAR(50)` | Unique, not null |
| `slug` | `VARCHAR(50)` | Unique, not null |
| `color` | `VARCHAR(7)` | Hex color for UI badges |

### `articles`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `SERIAL` | Primary key |
| `title` | `VARCHAR(500)` | Not null |
| `url` | `TEXT` | Unique, not null (dedup key) |
| `source` | `VARCHAR(20)` | Not null, `CHECK (source IN ('ARXIV','HACKERNEWS','REDDIT','RSS'))` |
| `source_name` | `VARCHAR(100)` | Display name (e.g., "r/LocalLLaMA") |
| `content` | `TEXT` | Article body / abstract |
| `summary` | `TEXT` | AI-generated summary (null until summarized) |
| `category_id` | `INTEGER` | Foreign key → `categories(id)` |
| `authors` | `TEXT[]` | PostgreSQL array |
| `published_at` | `TIMESTAMPTZ` | Original publication date |
| `fetched_at` | `TIMESTAMPTZ` | Default `NOW()` |
| `is_bookmarked` | `BOOLEAN` | Default `false` |

### `user_preferences`

| Column | Type | Description |
|--------|------|-------------|
| `id` | `SERIAL` | Primary key |
| `preferred_categories` | `TEXT[]` | User-selected category preferences |
| `preferred_sources` | `TEXT[]` | User-selected source preferences |
| `reading_history` | `INTEGER[]` | Article IDs viewed (last 50) |
| `created_at` | `TIMESTAMPTZ` | Default `NOW()` |
| `updated_at` | `TIMESTAMPTZ` | Updated on every change |

### Indexes

```sql
CREATE INDEX idx_articles_source     ON articles(source);
CREATE INDEX idx_articles_category   ON articles(category_id);
CREATE INDEX idx_articles_published  ON articles(published_at DESC);
CREATE INDEX idx_articles_bookmarked ON articles(is_bookmarked);
```

---

## Project Structure

```
final_project/
├── CLAUDE.md                          # AI assistant project instructions
├── LLM_News_Aggregator_Plan.md        # Full technical spec + 7-phase build order
├── README.md                          # ← you are here
│
├── database/
│   ├── schema.sql                     # Table definitions + indexes
│   └── seed.sql                       # 6 categories + 10 sample articles
│
├── backend/
│   ├── package.json                   # ES modules, Express 5, dependencies
│   ├── .env                           # Environment variables (not committed)
│   ├── .gitignore                     # node_modules/, .env
│   ├── server.js                      # Express app, route mounting, scheduler, error handling
│   ├── config/
│   │   ├── database.js                # pg.Pool + query() helper
│   │   ├── bedrock.js                 # BedrockRuntimeClient + invokeModel() helper
│   │   └── sources.js                 # Feed URLs configuration
│   ├── models/
│   │   ├── Article.js                 # findAll, findById, create, toggleBookmark, getBookmarked
│   │   ├── Category.js                # findAll, findBySlug, findById
│   │   └── UserPreference.js          # getOrCreate, updateReadingHistory, updatePreferences
│   ├── controllers/
│   │   ├── articleController.js       # CRUD handlers + feed fetch trigger
│   │   └── aiController.js            # summarize, categorize, recommend, ask
│   ├── services/
│   │   ├── feedService.js             # RSS, ArXiv, HackerNews, Reddit fetchers + fetchAllFeeds
│   │   ├── aiService.js               # Bedrock prompts + DB persistence for all 4 AI features
│   │   └── schedulerService.js        # node-cron wrapper (start/stop)
│   ├── routes/
│   │   ├── articleRoutes.js           # GET /, GET /:id, POST /fetch, PATCH /:id/bookmark
│   │   └── aiRoutes.js               # POST /summarize, /categorize, /recommend, /ask
│   └── middleware/
│       ├── validation.js              # Param/query validation
│       └── rateLimiter.js             # 10 req/min per IP for AI endpoints
│
├── frontend/
│   ├── package.json                   # React 19, Vite 8, Tailwind 4
│   ├── .env                           # VITE_API_URL
│   ├── vite.config.js                 # React + Tailwind plugins
│   └── src/
│       ├── index.css                  # Tailwind import + custom animations
│       ├── main.jsx                   # BrowserRouter + React root
│       ├── App.jsx                    # Route definitions
│       ├── services/
│       │   └── api.js                 # Axios instance + all API functions
│       └── components/
│           ├── Layout.jsx             # App shell, header, sidebar, FAB, AI panel
│           ├── ArticleList.jsx        # Feed grid with filters + search + pagination
│           ├── ArticleCard.jsx        # Individual article card
│           ├── ArticleDetail.jsx      # Full article view with AI tools
│           ├── CategoryFilter.jsx     # Filter chip row
│           ├── SearchBar.jsx          # Debounced search input
│           ├── AIAssistant.jsx        # Chat-style Q&A panel
│           ├── RecommendationPanel.jsx # Personalized sidebar
│           └── BookmarkList.jsx       # Saved articles grid
│
├── docs/
│   ├── architecture.md                # 3-tier diagram, data flows, AI pipeline
│   ├── api-reference.md               # All endpoints with examples
│   └── setup-guide.md                 # Step-by-step from scratch
│
├── skills/
│   ├── feed-fetching.md               # Source config, adding sources, troubleshooting
│   └── ai-integration.md              # Bedrock config, prompts, tuning, cost
│
├── features/
│   ├── article-aggregation.md         # User stories, acceptance criteria, edge cases
│   ├── ai-summarization.md            # How it works, prompt, examples, limitations
│   ├── recommendations.md             # Personalization logic, improvement ideas
│   └── qa-assistant.md                # Conversational flow, context selection
│
└── hooks/
    ├── pre-commit                     # Block .env files, lint staged JS/JSX
    └── pre-push                       # Block direct push to main/master
```

---

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| **Express 5** over Express 4 | Native async error handling — no `try/catch` wrapper needed in every route handler |
| **ES modules** (`"type": "module"`) | Modern import/export syntax; aligns with frontend code style |
| **`pg.Pool`** over single client | Connection reuse for concurrent requests; prevents connection exhaustion |
| **`ON CONFLICT (url) DO NOTHING`** | Idempotent inserts — safe to re-fetch feeds without duplicate articles |
| **`Promise.allSettled`** over `Promise.all` | One failing source (e.g., Reddit rate limit) shouldn't block the other three |
| **In-memory rate limiter** over Redis | Sufficient for single-instance deployment; avoids extra infrastructure dependency |
| **Simplified RAG** (recent articles as context) over vector search | No embedding infrastructure needed; works well for small-medium article counts |
| **Single `user_preferences` row** | Keeps the demo simple; no auth system needed. Production would use per-user rows |
| **Tailwind CSS 4** over component library | Utility classes give full design control; no unwanted opinionated styles |
| **Vite 8** over CRA | Faster dev server, native ESM, simpler config |
| **ArXiv regex parsing** over XML library | Zero extra dependencies for a simple Atom format; tradeoff is brittleness |
| **Reddit `User-Agent` header** | Reddit blocks requests without it — common API gotcha |

---

## Troubleshooting

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| `ECONNREFUSED 5432` | PostgreSQL not running | `brew services start postgresql@15` |
| `database "news_aggregator" does not exist` | DB not created | `createdb news_aggregator` |
| `The security token included in the request is invalid` | Expired temporary AWS creds or missing session token | Refresh credentials; add `AWS_SESSION_TOKEN` to `.env` if using `ASIA*` keys |
| `Could not load articles. Is the backend running?` | Backend not started or CORS issue | Start backend; verify it's on port 5000 |
| `429 Too Many Requests` on AI endpoints | Rate limiter triggered | Wait 60 seconds; limit is 10 req/min per IP |
| Vite scaffold fails with `styleText` error | Node.js < 20 | Upgrade to Node 20+ or use `npm create vite@5` |
| Reddit fetch returns 0 articles | Rate limited by Reddit | Reddit limits unauthenticated API calls; retry later |
| ArXiv fetch returns empty | ArXiv API downtime or schema change | Check server logs for the raw response |
| AI summary is low quality | Article has no `content` (only title) | HackerNews articles often lack content — the model works with what it has |
| Recommendations panel shows "Read a few articles" | No reading history yet | View 2–3 article detail pages first to build history |
