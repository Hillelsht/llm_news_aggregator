-- Categories
INSERT INTO categories (name, slug, color) VALUES
  ('LLM',               'llm',               '#6366f1'),
  ('Computer Vision',   'computer-vision',    '#f59e0b'),
  ('Reinforcement Learning', 'reinforcement-learning', '#10b981'),
  ('MLOps',             'mlops',              '#3b82f6'),
  ('NLP',               'nlp',                '#ec4899'),
  ('Research',          'research',           '#8b5cf6')
ON CONFLICT (slug) DO NOTHING;

-- Sample articles
INSERT INTO articles (title, url, source, source_name, content, category_id, authors, published_at) VALUES
(
  'Attention Is All You Need — Revisited',
  'https://arxiv.org/abs/1706.03762',
  'ARXIV',
  'arXiv',
  'The transformer architecture introduced in this seminal paper has become the backbone of modern NLP. This revisit examines how the architecture has evolved since 2017 and what variants have proved most impactful.',
  (SELECT id FROM categories WHERE slug = 'llm'),
  ARRAY['Ashish Vaswani', 'Noam Shazeer', 'Niki Parmar'],
  '2024-01-15 10:00:00+00'
),
(
  'GPT-4 Technical Report: Key Findings',
  'https://arxiv.org/abs/2303.08774',
  'ARXIV',
  'arXiv',
  'OpenAI releases details on GPT-4 capabilities including multimodal inputs, improved reasoning, and safety mitigations. The report covers evaluation benchmarks, training process, and known limitations.',
  (SELECT id FROM categories WHERE slug = 'llm'),
  ARRAY['OpenAI'],
  '2024-01-20 14:30:00+00'
),
(
  'Llama 2: Open Foundation and Fine-Tuned Chat Models',
  'https://arxiv.org/abs/2307.09288',
  'ARXIV',
  'arXiv',
  'Meta releases Llama 2, a collection of pretrained and fine-tuned large language models ranging from 7B to 70B parameters. Models are optimized for dialogue use cases and outperform open-source chat models on many benchmarks.',
  (SELECT id FROM categories WHERE slug = 'llm'),
  ARRAY['Hugo Touvron', 'Louis Martin', 'Kevin Stone'],
  '2024-01-22 09:00:00+00'
),
(
  'Show HN: I built a local RAG pipeline using only SQLite',
  'https://news.ycombinator.com/item?id=38987654',
  'HACKERNEWS',
  'Hacker News',
  'I wanted a minimal RAG setup without vector databases. Used SQLite FTS5 for full-text search, chunked documents, and pass retrieved chunks to a local Ollama model. Performance surprisingly good for small corpora.',
  (SELECT id FROM categories WHERE slug = 'nlp'),
  ARRAY['hnuser123'],
  '2024-02-01 16:45:00+00'
),
(
  'Ask HN: What local LLM setup are you running in 2024?',
  'https://news.ycombinator.com/item?id=38891234',
  'HACKERNEWS',
  'Hacker News',
  'Thread discussing popular local LLM setups. Top answers include Ollama + Mistral 7B, LM Studio with Phi-2, and llama.cpp for low-RAM machines. GPU vs CPU tradeoffs debated extensively.',
  (SELECT id FROM categories WHERE slug = 'llm'),
  ARRAY['hnuser456'],
  '2024-02-03 11:20:00+00'
),
(
  'Diffusion Models Beat GANs on Image Synthesis',
  'https://arxiv.org/abs/2105.05233',
  'ARXIV',
  'arXiv',
  'Diffusion probabilistic models achieve better sample quality than GANs on image synthesis tasks. The paper introduces classifier guidance and achieves state-of-the-art FID scores on ImageNet at 256x256 resolution.',
  (SELECT id FROM categories WHERE slug = 'computer-vision'),
  ARRAY['Prafulla Dhariwal', 'Alex Nichol'],
  '2024-01-28 08:00:00+00'
),
(
  'MLflow 2.9 Released: New LLM Tracking Features',
  'https://machinelearningmastery.com/mlflow-2-9-llm-tracking',
  'RSS',
  'Machine Learning Mastery',
  'MLflow 2.9 introduces native LLM experiment tracking including prompt versioning, token usage logging, and built-in evaluation metrics for RAG pipelines. Tutorial covers setup and integration with LangChain.',
  (SELECT id FROM categories WHERE slug = 'mlops'),
  ARRAY['Jason Brownlee'],
  '2024-02-05 13:00:00+00'
),
(
  'Proximal Policy Optimization Explained',
  'https://machinelearningmastery.com/ppo-explained',
  'RSS',
  'Machine Learning Mastery',
  'Deep dive into PPO, the RL algorithm behind ChatGPT RLHF training. Covers the clipped surrogate objective, value function loss, entropy bonus, and how PPO compares to TRPO. Includes PyTorch implementation walkthrough.',
  (SELECT id FROM categories WHERE slug = 'reinforcement-learning'),
  ARRAY['Jason Brownlee'],
  '2024-02-07 10:30:00+00'
),
(
  'Mistral 7B: A Local LLM That Punches Above Its Weight',
  'https://www.reddit.com/r/LocalLLaMA/comments/1abc123',
  'REDDIT',
  'r/LocalLLaMA',
  'Benchmarks comparing Mistral 7B against larger models. On common sense reasoning and coding tasks, Mistral 7B consistently outperforms Llama 2 13B while using significantly less VRAM. Sliding window attention explained.',
  (SELECT id FROM categories WHERE slug = 'llm'),
  ARRAY['reddit_ml_user'],
  '2024-02-08 17:00:00+00'
),
(
  'The State of AI Research 2024: Key Trends and Breakthroughs',
  'https://www.technologyreview.com/2024/02/state-of-ai',
  'RSS',
  'MIT Technology Review',
  'Annual review of AI progress covering multimodal models, AI safety research, regulatory developments, and emerging use cases in healthcare and science. Includes expert commentary on where the field is heading.',
  (SELECT id FROM categories WHERE slug = 'research'),
  ARRAY['MIT Tech Review Staff'],
  '2024-02-10 09:00:00+00'
)
ON CONFLICT (url) DO NOTHING;
