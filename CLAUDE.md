# CLAUDE.md — AI-Powered LLM & Data Science News Aggregator

## Project Overview
A full-stack news aggregation app that collects LLM/Data Science articles from RSS feeds and APIs (ArXiv, HackerNews, Reddit), with AI-powered summarization, categorization, recommendations, and Q&A via AWS Bedrock.

**Architecture:** 3-tier (React frontend → Node.js/Express backend → PostgreSQL)
**Plan file:** `LLM_News_Aggregator_Plan.md` — contains the full technical spec and 7-phase build order

## How to Work With Me (Guided Build Mode)

I want to complete this project in ~5-6 hours. Build efficiently but keep me learning — explain the important parts, skip the obvious ones.

### Workflow Per Phase
1. **Quick intro before each phase.** 2-3 sentences: what we're building, why it matters in the architecture, what concepts to watch for.
2. **Write complete files.** Don't break files into tiny chunks — write the full file, then highlight 2-3 key things worth understanding in it.
3. **Explain non-obvious decisions only.** If you pick `Promise.allSettled` over `Promise.all`, or use a specific SQL pattern, tell me why in 1-2 sentences. Don't explain what `useState` or `app.get()` does.
4. **Phase summary when done.** After each phase:
   - Files created/modified (bullet list)
   - 2-3 key takeaways (patterns, decisions, things I'd want to know for interviews or real projects)
   - How to test it (exact commands + expected output)
5. **Ask before starting the next phase.** Give me a moment to test and review before moving on.

### What NOT to Do
- Don't explain basic concepts (what middleware is, what hooks do, what REST means)
- Don't explain code line by line
- Don't write code in small incremental chunks — write complete files
- Don't give long architecture lectures

### What TO Do
- Follow the phased build order in `LLM_News_Aggregator_Plan.md` strictly
- Use the plan file as source of truth for file paths, structure, and testing checkpoints
- Point out patterns I'll see repeating across the project (first time only)
- Flag things that are especially relevant for understanding real-world development (e.g., why we deduplicate articles, why rate limiting matters for AI endpoints)
- If something fails, explain what went wrong and how you fixed it — those are good learning moments

## Tech Stack
- **Frontend:** React, React Router, Axios, Tailwind CSS
- **Backend:** Node.js, Express.js, dotenv, cors, pg (PostgreSQL client)
- **AI:** AWS Bedrock SDK (@aws-sdk/client-bedrock-runtime), Claude model
- **Feeds:** rss-parser, node-cron
- **Database:** PostgreSQL

## Common Commands
```bash
# Database
createdb news_aggregator
psql -d news_aggregator -f database/schema.sql
psql -d news_aggregator -f database/seed.sql

# Backend
cd backend && npm install && npm start    # runs on port 5000

# Frontend
cd frontend && npm install && npm run dev  # runs on port 5173

# Test endpoints
curl http://localhost:5000/health
curl http://localhost:5000/articles
```

## Project Structure (Target)
```
project-root/
├── CLAUDE.md                  ← you are here
├── LLM_News_Aggregator_Plan.md
├── claude.md                  ← (Phase 7: scaffolding deliverable)
├── README.md                  ← (Phase 7)
├── database/
│   ├── schema.sql
│   └── seed.sql
├── backend/
│   ├── server.js
│   ├── config/
│   ├── models/
│   ├── controllers/
│   ├── services/
│   ├── routes/
│   └── middleware/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.js
│   └── tailwind.config.js
├── docs/                      ← (Phase 7)
├── skills/                    ← (Phase 7)
├── features/                  ← (Phase 7)
└── hooks/                     ← (Phase 7)
```

## Coding Conventions
- Backend uses ES modules (`"type": "module"` in package.json)
- SQL uses snake_case (e.g., `published_at`, `is_bookmarked`)
- JavaScript/React uses camelCase (e.g., `publishedAt`, `isBookmarked`)
- Express routes follow RESTful conventions
- All database queries use parameterized queries ($1, $2) — never string concatenation
- Frontend uses functional components with hooks (no class components)
- Tailwind for all styling — no separate CSS files (except index.css for Tailwind directives)
- Environment variables in `.env` files (never committed)
