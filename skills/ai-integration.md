# Skill: AI Integration

## AWS Bedrock Configuration

Credentials in `backend/.env`. Client initialized in `backend/config/bedrock.js`.

The `invokeModel(prompt)` helper wraps `InvokeModelCommand` and returns the raw text response. All AI features call this helper — they never import the AWS SDK directly.

**Required IAM permission:** `bedrock:InvokeModel` on the target model ARN.

## Model

Current: `us.anthropic.claude-haiku-4-5-20251001-v1:0`

To change model, update `BEDROCK_MODEL_ID` in `.env`. The request format (`anthropic_version`, `messages`, `max_tokens`) is the same across all Claude models on Bedrock.

## The 4 AI Capabilities

### 1. Summarization (`POST /ai/summarize`)

Prompt strategy: give title + content, ask for 2-3 sentences, say "no preamble". Result saved to `articles.summary`.

### 2. Categorization (`POST /ai/categorize`)

Prompt strategy: list all valid category slugs, give article title + first 500 chars of content, ask for ONLY the slug. The response is sanitized with a regex (`/[^a-z0-9-]/g`) before lookup to handle stray whitespace or markdown.

### 3. Recommendations (`POST /ai/recommend`)

Prompt strategy: pass reading history IDs + recent unread articles as a list, ask for 5 picks in strict JSON. Response is extracted with `/\[[\s\S]*\]/` regex before `JSON.parse` to handle any preamble.

### 4. Q&A / RAG (`POST /ai/ask`)

Prompt strategy: inject 10 most recent articles as context, instruct model to use `[ID:X]` citation format. The frontend parses these tokens into clickable links using a regex in `AIAssistant.jsx`.

## Prompt Tuning

To improve output quality:
- **Summarization**: add `"Focus on practical implications"` or `"Use plain language"`.
- **Categorization**: if the model picks wrong categories, add 1-2 example classifications to the prompt.
- **Recommendations**: add user's preferred topics explicitly: `"The user is most interested in: transformers, fine-tuning"`.
- **Q&A**: increase `max_tokens` in `invokeModel` for longer answers; pass more articles for broader context.

## Cost Considerations

Claude Haiku is the cheapest Claude model on Bedrock. Each summarization call uses ~500 input tokens + ~100 output tokens. At Haiku pricing, 1000 summarizations ≈ $0.08. Rate limiting (10 req/min) caps runaway usage.
