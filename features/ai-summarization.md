# Feature: AI Summarization

## How It Works

1. User clicks "Summarize with AI" on an article detail page.
2. Frontend calls `POST /ai/summarize` with `{ articleId }`.
3. Backend fetches the article's `title` and `content` from the DB.
4. Builds a prompt instructing Claude to write a 2-3 sentence summary.
5. Sends to AWS Bedrock, receives text response.
6. Saves summary to `articles.summary` column.
7. Returns `{ summary }` to frontend, which renders it in the green AI Summary card.

On subsequent loads of the same article, the summary is returned directly from the DB — no Bedrock call needed.

## Prompt Template

```
Summarize the following article in 2-3 concise sentences.
Focus on the key findings or main point.
Return only the summary, no preamble.

Title: {title}
Content: {content}
```

## Example

**Input title:** "Llama 2: Open Foundation and Fine-Tuned Chat Models"

**Output:** "Meta releases Llama 2, a family of open-source LLMs ranging from 7B to 70B parameters, optimized for dialogue tasks. The models outperform existing open-source chat models on most benchmarks and are available for commercial use. The paper details the RLHF training process and safety evaluations conducted during development."

## Limitations

- Requires article `content` to be populated — ArXiv and RSS articles usually have it; HackerNews links often don't.
- If `content` is null, falls back to summarizing only the title (low quality).
- Bedrock calls take 2-5 seconds — the UI shows a spinner during this time.
