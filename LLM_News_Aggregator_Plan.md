# AI-Powered LLM & Data Science News Aggregator — Project Plan

## Context
Create a full-stack news aggregation web application using the same technologies and 3-tier architecture as the Task Management Project exercise. The app aggregates LLM/Data Science news from RSS feeds and public APIs, with a full AI assistant powered by AWS Bedrock (summarization, categorization, personalized recommendations, and natural language Q&A). Must be responsive on both desktop and mobile browsers.

**Technologies:** React + React Router + Axios + Tailwind CSS | Node.js + Express.js + AWS Bedrock SDK + rss-parser + node-cron | PostgreSQL

## Deliverables

### 1. Project Document (.docx)
A `.docx` file mirroring the `Task_Management_Project.docx` format exactly — generated via `python-docx` using the original as a style template. Sections:

| Section | Content |
|---------|---------|
| Title & Info Table | "AI-Powered LLM & Data Science News Aggregator", goal, tech, 4 weeks |
| 1. Overview | System description — aggregate, summarize, categorize, recommend, Q&A |
| 2. Architecture | 3-tier diagram (same visual style), layer explanations, benefits |
| 3. Requirements | 3.1 Core Features (aggregation, display, filtering, search, bookmarks, responsive UI, AI assistant) / 3.2 Bedrock Integration (all 4 AI features with JSON examples) |
| 4. Backend | Project structure tree, Article model (TypeScript interface), PostgreSQL schema, AI service (4 functions with prompt templates), controller, routes |
| 5. Frontend | Project structure tree, API service code, AIAssistant component code |
| 6. AWS Bedrock Setup | Prerequisites, environment variables |
| 7. Submission | Grading table: Backend 35%, Frontend 30%, AI 20%, Docs 10%, Code Quality 5% |
| 8. Scaffolding | Pre-built files: claude.md, docs/, skills/, features/, hooks/ |

### 2. Pre-Built Scaffolding Files
- `claude.md` — Claude Code project configuration
- `docs/architecture.md`, `docs/api-reference.md`, `docs/setup-guide.md`
- `skills/feed-fetching.md`, `skills/ai-integration.md`
- `features/article-aggregation.md`, `features/ai-summarization.md`, `features/recommendations.md`, `features/qa-assistant.md`
- `hooks/pre-commit`, `hooks/pre-push`

---

## Backend Structure

```
backend/
├── server.js
├── config/
│   ├── database.js          # pg.Pool + query helper
│   ├── bedrock.js            # AWS Bedrock client + invokeModel helper
│   └── sources.js            # Feed source URLs configuration
├── models/
│   ├── Article.js            # findAll, findById, create, toggleBookmark
│   ├── Category.js           # findAll, findBySlug
│   └── UserPreference.js     # getOrCreate, updateReadingHistory, updatePreferences
├── controllers/
│   ├── articleController.js  # getAllArticles, getArticleById, fetchNewArticles, toggleBookmark
│   └── aiController.js       # summarize, categorize, recommend, ask
├── services/
│   ├── aiService.js          # summarizeArticle, categorizeArticle, getRecommendations, answerQuestion
│   ├── feedService.js        # fetchRSSFeeds, fetchArxivArticles, fetchHackerNewsArticles, fetchRedditArticles, fetchAllFeeds
│   └── schedulerService.js   # node-cron scheduler for periodic feed fetching
├── routes/
│   ├── articleRoutes.js      # GET /, GET /:id, POST /fetch, PATCH /:id/bookmark
│   └── aiRoutes.js           # POST /summarize, /categorize, /recommend, /ask
├── middleware/
│   ├── validation.js         # param/query validation
│   └── rateLimiter.js        # rate limiting for AI endpoints
└── package.json
```

## Frontend Structure

```
frontend/src/
├── components/
│   ├── Layout.jsx              # Header, nav, footer, responsive shell
│   ├── ArticleList.jsx         # Grid of cards + pagination
│   ├── ArticleCard.jsx         # Single article card with source badge, category tag, bookmark
│   ├── ArticleDetail.jsx       # Full article view + AI summarize/categorize buttons
│   ├── CategoryFilter.jsx      # Filter chips (horizontal scroll on mobile)
│   ├── SearchBar.jsx           # Debounced search input
│   ├── AIAssistant.jsx         # Chat-style Q&A panel (side panel desktop, fullscreen mobile)
│   ├── RecommendationPanel.jsx # Personalized recommendations with AI reasoning
│   └── BookmarkList.jsx        # Saved articles view
├── services/
│   └── api.js                  # Axios instance + all API functions
├── App.jsx                     # React Router setup
└── index.js
```

## PostgreSQL Schema

```sql
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  slug VARCHAR(50) UNIQUE NOT NULL,
  color VARCHAR(7)
);

CREATE TABLE articles (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  url TEXT NOT NULL UNIQUE,
  source VARCHAR(20) NOT NULL CHECK (source IN ('ARXIV','HACKERNEWS','REDDIT','RSS')),
  source_name VARCHAR(100),
  content TEXT,
  summary TEXT,
  category_id INTEGER REFERENCES categories(id),
  authors TEXT[],
  published_at TIMESTAMPTZ,
  fetched_at TIMESTAMPTZ DEFAULT NOW(),
  is_bookmarked BOOLEAN DEFAULT false
);

CREATE TABLE user_preferences (
  id SERIAL PRIMARY KEY,
  preferred_categories TEXT[],
  preferred_sources TEXT[],
  reading_history INTEGER[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_articles_source ON articles(source);
CREATE INDEX idx_articles_category ON articles(category_id);
CREATE INDEX idx_articles_published ON articles(published_at DESC);
CREATE INDEX idx_articles_bookmarked ON articles(is_bookmarked);
```

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | /articles | List articles (query: category, source, search, page) |
| GET | /articles/:id | Get single article |
| POST | /articles/fetch | Trigger feed refresh from all sources |
| PATCH | /articles/:id/bookmark | Toggle bookmark on article |
| POST | /ai/summarize | AI-summarize an article (body: { articleId }) |
| POST | /ai/categorize | AI-categorize an article (body: { articleId }) |
| POST | /ai/recommend | Get personalized recommendations |
| POST | /ai/ask | Natural language Q&A (body: { question }) |

## News Sources

**RSS Feeds:**
- Towards Data Science: `https://towardsdatascience.com/feed`
- MIT Technology Review AI: `https://www.technologyreview.com/feed/`
- Machine Learning Mastery: `https://machinelearningmastery.com/feed/`

**APIs:**
- ArXiv: `http://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.CL+OR+cat:cs.LG&sortBy=submittedDate&max_results=20`
- HackerNews (Algolia): `https://hn.algolia.com/api/v1/search_by_date?query=machine+learning+OR+LLM+OR+AI&tags=story`
- Reddit: `https://www.reddit.com/r/MachineLearning/hot.json`, `/r/LocalLLaMA/hot.json`, `/r/datascience/hot.json`

---

## Phased Build Order

### Phase 1: Foundation — Project Scaffolding, Express Server, Database Schema
**Goal:** Stand up a running Express server and a PostgreSQL database with tables and seed data.

**Files to create:**
- `backend/package.json` (via `npm init -y`, add `"type": "module"`, `"start"` script)
- `backend/.env` — PORT=5000, DATABASE_URL
- `backend/.gitignore` — node_modules/, .env
- `backend/server.js` — minimal Express app with `GET /health` returning `{ status: "ok" }`
- `backend/config/database.js` — `pg.Pool` using DATABASE_URL, exports `query(text, params)`
- `database/schema.sql` — full schema (tables + indexes as above)
- `database/seed.sql` — 6 categories + 8-10 sample articles with realistic data

**Key concepts:** npm/package.json, Express basics (app.use, app.get, app.listen), environment variables + dotenv, PostgreSQL CREATE TABLE/SERIAL/REFERENCES/CHECK/TEXT[], connection pooling with pg.Pool

**Testing checkpoint:**
1. `createdb news_aggregator && psql -d news_aggregator -f database/schema.sql && psql -d news_aggregator -f database/seed.sql`
2. `cd backend && npm install && npm start` → visit `http://localhost:5000/health` → see `{"status":"ok"}`
3. Verify DB connection with a temp route querying categories

**Estimated time:** 20-30 min

---

### Phase 2: Backend Models and CRUD API Routes
**Goal:** Build the full REST API for articles with Model-Controller-Route layering, testable via Postman.

**Files to create:**
- `backend/models/Article.js` — findAll (dynamic WHERE, JOIN categories, pagination), findById, create (INSERT...ON CONFLICT DO NOTHING), toggleBookmark, getBookmarked
- `backend/models/Category.js` — findAll, findBySlug, findById
- `backend/controllers/articleController.js` — getAllArticles, getArticleById, fetchNewArticles (placeholder), toggleBookmark
- `backend/routes/articleRoutes.js` — GET /, GET /:id, POST /fetch, PATCH /:id/bookmark
- `backend/middleware/validation.js` — validate :id as positive integer, validate enum query params

**Modify:** `backend/server.js` — mount articleRoutes at `/articles`, add global error middleware

**Key concepts:** MVC pattern, parameterized SQL ($1, $2) to prevent injection, Express Router, pagination (LIMIT/OFFSET + COUNT), UPSERT/ON CONFLICT, HTTP methods (GET/POST/PATCH), centralized error handling

**Testing checkpoint:**
1. `GET /articles` → seeded articles with pagination
2. `GET /articles?category=llm` → filtered results
3. `GET /articles?search=transformer` → search results
4. `GET /articles/1` → single article
5. `PATCH /articles/1/bookmark` → toggles bookmark (call twice to verify)
6. `GET /articles/99999` → 404
7. `POST /articles/fetch` → placeholder message

**Estimated time:** 30-40 min

---

### Phase 3: Feed Ingestion Service and Scheduler
**Goal:** Pull real articles from RSS feeds, ArXiv, HackerNews, and Reddit, store them, automate with cron.

**Files to create:**
- `backend/config/sources.js` — configuration object with all feed URLs
- `backend/services/feedService.js` — fetchRSSFeeds (rss-parser), fetchArxivArticles (Atom XML), fetchHackerNewsArticles (Algolia API), fetchRedditArticles (JSON API with User-Agent), fetchAllFeeds (Promise.allSettled, dedup by URL, bulk insert)
- `backend/services/schedulerService.js` — node-cron schedule (`0 */2 * * *`), startScheduler/stopScheduler, logging

**Modify:** `backend/server.js` — import scheduler, call startScheduler() after listen, graceful shutdown on SIGTERM
**Modify:** `backend/controllers/articleController.js` — replace fetchNewArticles placeholder with real feedService.fetchAllFeeds() call

**Key concepts:** RSS/Atom feeds + rss-parser, consuming third-party APIs (rate limits, User-Agent for Reddit), data normalization (different shapes → single schema), Promise.allSettled vs Promise.all (partial failure resilience), cron scheduling, idempotent operations, graceful shutdown

**Testing checkpoint:**
1. `POST /articles/fetch` → returns summary `{ total: ~47, new: ~47, sources: { rss: 12, arxiv: 15, hackernews: 10, reddit: 10 } }`
2. `GET /articles` → real articles from real sources
3. Second `POST /articles/fetch` → lower `new` count (duplicates skipped)
4. Server logs show scheduler initialized
5. If one source fails, others still succeed

**Estimated time:** 40-50 min

---

### Phase 4: React Frontend — Setup, Article Display, Basic Layout
**Goal:** Create the React + Tailwind frontend, display articles, implement category filtering and search.

**Files to create:**
- `frontend/` (via Vite: `npm create vite@latest frontend -- --template react`)
- `frontend/.env` — VITE_API_URL=http://localhost:5000
- `frontend/tailwind.config.js`, `frontend/postcss.config.js`
- `frontend/src/index.css` — Tailwind directives
- `frontend/src/index.js` — BrowserRouter wrapper
- `frontend/src/App.jsx` — React Router routes: `/` → ArticleList, `/articles/:id` → ArticleDetail
- `frontend/src/components/Layout.jsx` — header, nav, main content, footer (sticky header)
- `frontend/src/services/api.js` — Axios instance + getArticles, getArticleById, toggleBookmark, fetchNewArticles
- `frontend/src/components/ArticleList.jsx` — useState/useEffect, fetch + render grid of ArticleCards, include CategoryFilter + SearchBar, loading/error states, pagination
- `frontend/src/components/ArticleCard.jsx` — card with title, source badge (color-coded), category tag, date, truncated summary, bookmark icon, "Read more" link
- `frontend/src/components/ArticleDetail.jsx` — useParams for ID, full article, metadata, external link, bookmark toggle, back button
- `frontend/src/components/CategoryFilter.jsx` — row of filter chips, active highlight, "All" option
- `frontend/src/components/SearchBar.jsx` — debounced input (300ms), clear button

**Modify:** `backend/server.js` — add CORS middleware (`npm install cors`) for localhost:5173

**Key concepts:** Vite vs CRA, Tailwind utility-first CSS + responsive prefixes (md:, lg:), React Router (BrowserRouter, Routes, Route, Link, useParams, useNavigate), Axios instances, useState/useEffect + dependency array, component composition + lifting state, controlled inputs, debouncing, CORS, loading/error states

**Testing checkpoint:**
1. `npm run dev` (frontend) + backend running → app at http://localhost:5173
2. Article grid loads with real data
3. Category filter chips filter articles
4. Search bar filters after debounce
5. "Read more" navigates to detail page
6. Bookmark icon toggles state
7. Back button returns to list
8. Stopping backend shows error state (not crash)

**Estimated time:** 50-60 min

---

### Phase 5: AWS Bedrock Integration — Summarization and Categorization
**Goal:** Connect to AWS Bedrock, build AI service with summarize + categorize, wire to frontend with one-click buttons.

**Files to create:**
- `backend/config/bedrock.js` — BedrockRuntimeClient + invokeModel helper
- `backend/services/aiService.js` — summarizeArticle (prompt + Bedrock call + save to DB), categorizeArticle (prompt + classify + update DB), stubs for getRecommendations/answerQuestion
- `backend/controllers/aiController.js` — summarize (expects { articleId }), categorize, stubs for recommend/ask
- `backend/routes/aiRoutes.js` — POST /summarize, /categorize, /recommend, /ask
- `backend/middleware/rateLimiter.js` — in-memory rate limiter (10 req/min per IP for AI endpoints)

**Modify:** `backend/.env` — add AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, BEDROCK_MODEL_ID
**Modify:** `backend/server.js` — mount aiRoutes at `/ai`, apply rateLimiter
**Modify:** `frontend/src/services/api.js` — add summarizeArticle(id), categorizeArticle(id)
**Modify:** `frontend/src/components/ArticleDetail.jsx` — "Summarize with AI" button + "Auto-categorize" button with loading spinners
**Modify:** `frontend/src/components/ArticleCard.jsx` — show summary if available, "AI" badge on summarized articles

**Key concepts:** AWS SDK v3 (modular imports), AWS Bedrock (InvokeModel, Claude model ID, request format with anthropic_version + messages + max_tokens), prompt engineering (summarization + classification), rate limiting (cost/latency protection), async UX (loading states for slow AI calls), error handling for external services

**Testing checkpoint:**
1. `POST /ai/summarize` with `{ articleId: 1 }` → returns summary (2-5 sec)
2. `GET /articles/1` → summary field now populated
3. `POST /ai/categorize` with `{ articleId: 1 }` → returns valid category
4. 15 rapid requests → rate limiter returns 429 after 10th
5. Frontend: "Summarize with AI" button shows spinner then summary
6. Frontend: "Auto-categorize" updates category badge
7. Invalid/missing articleId → 400 error (not 500)

**Estimated time:** 40-50 min

---

### Phase 6: Advanced AI — Recommendations, Q&A, Bookmarks View
**Goal:** Complete AI features with personalized recommendations + conversational Q&A, build frontend components, finish bookmarks.

**Files to create:**
- `backend/models/UserPreference.js` — getOrCreate, updateReadingHistory(articleId), updatePreferences(data)
- `frontend/src/components/AIAssistant.jsx` — chat panel with message history, text input, send button, typing indicator, suggested starter questions, clickable article citations
- `frontend/src/components/RecommendationPanel.jsx` — calls getRecommendations on mount, shows recommended cards with AI reasoning, refresh button
- `frontend/src/components/BookmarkList.jsx` — fetches bookmarked articles, same card grid, empty state

**Modify:** `backend/services/aiService.js` — implement getRecommendations (user prefs + recent articles → top 5 with reasoning) and answerQuestion (question + article context → answer with citations)
**Modify:** `backend/controllers/aiController.js` — implement recommend and ask handlers
**Modify:** `backend/controllers/articleController.js` — in getArticleById, track reading history
**Modify:** `frontend/src/services/api.js` — add askQuestion, getRecommendations, getBookmarkedArticles
**Modify:** `frontend/src/App.jsx` — add /bookmarks route, add AIAssistant as global floating component
**Modify:** `frontend/src/components/Layout.jsx` — floating action button (bottom-right) to toggle AI Assistant, "Bookmarks" nav link
**Modify:** `backend/routes/articleRoutes.js` — add bookmarked query param support

**Key concepts:** Conversational UI (message history array, auto-scroll, chat layout), context-aware AI / simplified RAG (passing articles as context), structured AI output (JSON parsing, handling malformed responses), personalization (reading history → recommendations), state management at scale, floating/overlay components (z-index, toggle), empty states

**Testing checkpoint:**
1. `POST /ai/recommend` → returns recommended article IDs with reasons
2. `POST /ai/ask` with `{ question: "Latest trends in LLM research?" }` → answer with citations
3. Frontend: AI Assistant opens, type question → typing indicator → answer with clickable article links
4. Click cited article → navigates to detail page
5. Recommendations panel shows personalized results
6. `/bookmarks` shows bookmarked articles (or empty state if none)
7. Bookmark an article → appears in /bookmarks

**Estimated time:** 50-60 min

---

### Phase 7: Responsive Polish, Scaffolding Files, Documentation, Hooks
**Goal:** Full responsive design (desktop + mobile), all scaffolding/documentation files, git hooks.

**Files to create:**
- `claude.md` — project overview, architecture, tech stack, run commands, conventions
- `README.md` — description, features, tech stack, prerequisites, install steps, env vars, API summary, structure tree
- `docs/architecture.md` — 3-tier explanation with diagram, data flow, AI pipeline
- `docs/api-reference.md` — all 8 endpoints with method, path, body, response examples, error codes
- `docs/setup-guide.md` — step-by-step from scratch (Node, PostgreSQL, env, deps, migrations, start)
- `skills/feed-fetching.md` — sources, adding new sources, normalization, scheduler config, troubleshooting
- `skills/ai-integration.md` — Bedrock config, 4 AI capabilities, prompt templates, tuning, cost
- `features/article-aggregation.md` — user stories, acceptance criteria, implementation notes, edge cases
- `features/ai-summarization.md` — how it works, prompt, example I/O, limitations
- `features/recommendations.md` — personalization logic, data used, improvement ideas
- `features/qa-assistant.md` — conversational flow, context selection, example conversations, limitations
- `hooks/pre-commit` — eslint on staged .js/.jsx, block .env files
- `hooks/pre-push` — run tests, block direct push to main

**Responsive modifications:**
- `Layout.jsx` — mobile hamburger menu, collapsible nav, responsive padding
- `ArticleList.jsx` — grid: 1 col mobile, 2 col tablet (md:), 3 col desktop (lg:)
- `ArticleCard.jsx` — responsive text sizes, touch-friendly bookmark button (min 44x44px)
- `ArticleDetail.jsx` — full-width mobile, max-w-3xl desktop, stack metadata vertically on mobile
- `CategoryFilter.jsx` — horizontal scroll on mobile (overflow-x-auto), wrap on desktop
- `SearchBar.jsx` — full-width mobile, fixed-width desktop
- `AIAssistant.jsx` — fullscreen overlay on mobile, side panel on desktop
- `RecommendationPanel.jsx` — accordion on mobile, sidebar on desktop
- `BookmarkList.jsx` — same responsive grid as ArticleList

**Key concepts:** Tailwind responsive breakpoints (sm:/md:/lg:/xl:), mobile-first approach, mobile navigation (hamburger, drawer), touch targets (44px min), project documentation, git hooks (pre-commit/pre-push), DX files (claude.md, features/, skills/)

**Testing checkpoint:**
1. Desktop (1440px+): 3-column grid, AI side panel, horizontal nav, sidebar recommendations
2. Tablet (768px): 2-column grid, layout adjusts smoothly
3. Mobile (375px): 1-column grid, hamburger nav, fullscreen AI overlay, horizontal-scroll filters, 44px+ tap targets
4. Continuous resize: no breaks, no horizontal scrollbar, no overlapping
5. All .md files contain meaningful, accurate content
6. `chmod +x hooks/pre-commit && ./hooks/pre-commit` runs lint
7. Follow docs/setup-guide.md — every instruction is accurate

**Estimated time:** 40-50 min

---

## Summary

| Phase | Name | Key Deliverable | Time |
|-------|------|----------------|------|
| 1 | Foundation | Running Express + PostgreSQL with seed data | 20-30 min |
| 2 | Backend CRUD | Full article REST API (Postman-testable) | 30-40 min |
| 3 | Feed Ingestion | Real articles from RSS/APIs on a schedule | 40-50 min |
| 4 | React Frontend | Visual article browser with filtering + search | 50-60 min |
| 5 | AI Core | Bedrock summarization + categorization | 40-50 min |
| 6 | Advanced AI | Recommendations, Q&A assistant, bookmarks | 50-60 min |
| 7 | Polish & Docs | Responsive design, scaffolding, documentation, hooks | 40-50 min |
| **Total** | | **Complete application** | **5-6h** |

*Time estimates assume Claude Code writes the code and the user reviews, tests, and asks questions at each phase.*

**Dependency graph:**
```
Phase 1 (DB + Server)
  └─> Phase 2 (Models + CRUD)
        ├─> Phase 3 (Feed Services)
        └─> Phase 4 (React Frontend)     ← can start after Phase 2, doesn't need Phase 3
              └─> Phase 5 (AI Core)
                    └─> Phase 6 (Advanced AI)
                          └─> Phase 7 (Polish + Docs)
```
Note: Phase 4 can start right after Phase 2 — seed data is enough to build the frontend. Real feeds (Phase 3) are a bonus.
