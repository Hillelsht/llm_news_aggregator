export const RSS_FEEDS = [
  { url: 'https://towardsdatascience.com/feed',              name: 'Towards Data Science' },
  { url: 'https://www.technologyreview.com/feed/',           name: 'MIT Technology Review' },
  { url: 'https://machinelearningmastery.com/feed/',         name: 'Machine Learning Mastery' },
];

export const ARXIV_URL =
  'http://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.CL+OR+cat:cs.LG&sortBy=submittedDate&max_results=20';

export const HACKERNEWS_URL =
  'https://hn.algolia.com/api/v1/search_by_date?query=machine+learning+OR+LLM+OR+AI&tags=story&hitsPerPage=15';

export const REDDIT_SUBREDDITS = [
  'MachineLearning',
  'LocalLLaMA',
  'datascience',
];
