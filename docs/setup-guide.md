# Setup Guide

Step-by-step from a clean machine.

## Prerequisites

- **Node.js 20+** — `node --version` to check. Install via Homebrew: `brew install node@20`
- **PostgreSQL** — `psql --version`. Install: `brew install postgresql@15 && brew services start postgresql@15`
- **AWS account** with Bedrock enabled and Claude model access granted in your region

## 1. Clone / Navigate to Project

```bash
cd /path/to/final_project
```

## 2. Database

```bash
createdb news_aggregator
psql -d news_aggregator -f database/schema.sql
psql -d news_aggregator -f database/seed.sql

# Verify
psql -d news_aggregator -c "SELECT count(*) FROM articles;"
# → 10 (seeded articles)
```

## 3. Backend Environment

```bash
cd backend
```

Create `.env`:
```
PORT=5000
DATABASE_URL=postgresql://localhost:5432/news_aggregator
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_SESSION_TOKEN=your_session_token   # omit if using permanent IAM key
BEDROCK_MODEL_ID=us.anthropic.claude-haiku-4-5-20251001-v1:0
```

**AWS setup:**
1. IAM → Users → Security credentials → Create access key
2. Attach policy: `AmazonBedrockFullAccess`
3. Bedrock console → Model access → Enable Claude Haiku in your region

## 4. Install & Start Backend

```bash
cd backend
npm install
npm start
# → "Server running on port 5000"
# → "[scheduler] Initialized — feeds will refresh every 2 hours"

# Verify
curl http://localhost:5000/health
# → {"status":"ok","db":"connected"}
```

## 5. Install & Start Frontend

```bash
cd frontend
npm install
npm run dev
# → Local: http://localhost:5173
```

## 6. Fetch Real Articles

In the browser, click **Fetch New** in the header, or:

```bash
curl -X POST http://localhost:5000/articles/fetch
```

## 7. Verify AI

```bash
# Get an article id first
curl http://localhost:5000/articles | python3 -m json.tool | grep '"id"' | head -1

# Summarize it
curl -X POST http://localhost:5000/ai/summarize \
  -H "Content-Type: application/json" \
  -d '{"articleId": 1}'
```

## Troubleshooting

| Error | Fix |
|-------|-----|
| `ECONNREFUSED 5432` | PostgreSQL not running: `brew services start postgresql@15` |
| `database "news_aggregator" does not exist` | Run `createdb news_aggregator` |
| `The security token included in the request is invalid` | Temporary AWS credentials expired — refresh or add `AWS_SESSION_TOKEN` |
| `Could not load articles. Is the backend running?` | Backend not started or CORS mismatch |
| Vite scaffold fails with Node 18 | Use `npm create vite@5` or upgrade to Node 20 |
