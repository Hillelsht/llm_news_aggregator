# Feature: Q&A Assistant

## Conversational Flow

1. User clicks the ✨ floating button (bottom-right).
2. Assistant panel opens — shows 4 suggested starter questions.
3. User types a question or clicks a starter.
4. Frontend adds the user message to the chat history array and calls `POST /ai/ask`.
5. Backend fetches 10 most recent articles, builds a context + question prompt, calls Bedrock.
6. Response appears in the chat; `[ID:X]` citations are parsed into clickable article links.
7. Clicking a cited article navigates to the detail page and closes the panel.

## Context Selection

Currently uses the 10 most recent articles by `published_at`. This is simple but not always the most relevant context for a given question.

A more sophisticated approach (not yet implemented):
- Embed all article summaries as vectors.
- For each question, find the top-k nearest articles by cosine similarity.
- Pass those as context instead of the most recent.

## Example Conversation

**User:** What are the latest trends in LLM research?

**Assistant:** Recent articles highlight several key trends. First, open-source models are closing the gap with proprietary ones — [Article 3] shows Llama 2 performing competitively with GPT-3.5 on several benchmarks. Second, efficient inference is a major focus, with [Article 9] covering sliding window attention in Mistral 7B. Third, RLHF and instruction tuning remain central to making models useful for chat applications.

## Limitations

- Context is limited to 10 articles — the model may miss relevant older content.
- No persistent conversation memory between sessions (message history is in React state only).
- If the answer references an article ID not in the DB, the link will navigate to a 404.
