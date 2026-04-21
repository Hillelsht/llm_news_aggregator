# Architecture

## 3-Tier Overview

```
┌─────────────────────────────────────┐
│           React Frontend            │  Port 5173
│  ArticleList · AIAssistant · etc.   │
└─────────────────┬───────────────────┘
                  │ HTTP (Axios)
┌─────────────────▼───────────────────┐
│         Node.js / Express           │  Port 5000
│  Routes → Controllers → Services   │
│  Scheduler (node-cron, every 2h)   │
└──────┬──────────────────────┬───────┘
       │ pg.Pool              │ AWS SDK
┌──────▼──────┐      ┌────────▼───────┐
│ PostgreSQL  │      │  AWS Bedrock   │
│  articles   │      │  Claude model  │
│  categories │      └────────────────┘
│  user_prefs │
└─────────────┘
```

## Layer Responsibilities

**Frontend** — React SPA. All state is local (useState/useEffect). No global store. Communicates with backend exclusively via Axios calls to the REST API.

**Backend** — Express 5 with ES modules. Structured as MVC: routes wire HTTP verbs to controllers, controllers call models (SQL) or services (external I/O), services handle Bedrock and feed fetching. node-cron runs `fetchAllFeeds` every 2 hours independently of HTTP requests.

**Database** — PostgreSQL. Three tables: `articles` (core content), `categories` (taxonomy), `user_preferences` (single-row personalization). All queries use parameterized statements.

**Bedrock** — AWS managed AI service. The backend sends prompts via `InvokeModelCommand`, receives text responses. The frontend never touches AWS directly — all AI calls go through the `/ai/*` routes, which are rate-limited at 10 req/min per IP.

## Data Flow: Feed Ingestion

```
POST /articles/fetch
  → feedService.fetchAllFeeds()
    → Promise.allSettled([RSS, ArXiv, HackerNews, Reddit])
    → normalize all shapes to { title, url, source, ... }
    → deduplicate by URL (in-memory Set)
    → INSERT ... ON CONFLICT (url) DO NOTHING
  ← { total, new, sources }
```

## Data Flow: AI Summarization

```
POST /ai/summarize { articleId }
  → rateLimiter middleware (10 req/min)
  → aiController.summarize()
  → aiService.summarizeArticle()
    → SELECT article from DB
    → build prompt
    → invokeModel() → BedrockRuntimeClient
    → UPDATE articles SET summary = ...
  ← { summary: "..." }
```

## AI Pipeline (Q&A / RAG)

```
POST /ai/ask { question }
  → fetch 10 most recent articles from DB
  → build context string (title + summary/content per article)
  → send [context + question] to Bedrock
  → model answers grounded in provided articles, cites [ID:X]
  → frontend parses [ID:X] tokens into clickable links
```
