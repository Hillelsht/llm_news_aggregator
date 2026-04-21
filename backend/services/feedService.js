import RSSParser from 'rss-parser';
import * as Article from '../models/Article.js';
import { RSS_FEEDS, ARXIV_URL, HACKERNEWS_URL, REDDIT_SUBREDDITS } from '../config/sources.js';

const rssParser = new RSSParser();

export async function fetchRSSFeeds() {
  const articles = [];

  for (const feed of RSS_FEEDS) {
    try {
      const parsed = await rssParser.parseURL(feed.url);
      for (const item of parsed.items.slice(0, 10)) {
        articles.push({
          title:        item.title?.slice(0, 499) || 'Untitled',
          url:          item.link,
          source:       'RSS',
          source_name:  feed.name,
          content:      item.contentSnippet || item.content || null,
          authors:      item.creator ? [item.creator] : [],
          published_at: item.pubDate ? new Date(item.pubDate) : null,
        });
      }
    } catch (err) {
      console.error(`RSS fetch failed for ${feed.name}:`, err.message);
    }
  }

  return articles;
}

export async function fetchArxivArticles() {
  const articles = [];

  try {
    const res = await fetch(ARXIV_URL);
    const xml = await res.text();

    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];

    for (const entry of entries) {
      const title      = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.replace(/\s+/g, ' ').trim();
      const url        = entry.match(/<id>(https?:\/\/[^<]+)<\/id>/)?.[1]?.trim();
      const summary    = entry.match(/<summary>([\s\S]*?)<\/summary>/)?.[1]?.replace(/\s+/g, ' ').trim();
      const published  = entry.match(/<published>([\s\S]*?)<\/published>/)?.[1]?.trim();
      const authorTags = [...entry.matchAll(/<author>[\s\S]*?<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/g)];
      const authors    = authorTags.map(m => m[1].trim());

      if (!title || !url) continue;

      articles.push({
        title:        title.slice(0, 499),
        url,
        source:       'ARXIV',
        source_name:  'arXiv',
        content:      summary || null,
        authors,
        published_at: published ? new Date(published) : null,
      });
    }
  } catch (err) {
    console.error('ArXiv fetch failed:', err.message);
  }

  return articles;
}

export async function fetchHackerNewsArticles() {
  const articles = [];

  try {
    const res = await fetch(HACKERNEWS_URL);
    const data = await res.json();

    for (const hit of data.hits || []) {
      if (!hit.url) continue;
      articles.push({
        title:        (hit.title || 'Untitled').slice(0, 499),
        url:          hit.url,
        source:       'HACKERNEWS',
        source_name:  'Hacker News',
        content:      hit.story_text || null,
        authors:      hit.author ? [hit.author] : [],
        published_at: hit.created_at ? new Date(hit.created_at) : null,
      });
    }
  } catch (err) {
    console.error('HackerNews fetch failed:', err.message);
  }

  return articles;
}

export async function fetchRedditArticles() {
  const articles = [];

  for (const sub of REDDIT_SUBREDDITS) {
    try {
      const res = await fetch(
        `https://www.reddit.com/r/${sub}/hot.json?limit=10`,
        { headers: { 'User-Agent': 'news-aggregator-bot/1.0' } }
      );
      const data = await res.json();

      for (const post of data.data?.children || []) {
        const p = post.data;
        if (p.is_self && !p.selftext) continue;
        articles.push({
          title:        (p.title || 'Untitled').slice(0, 499),
          url:          p.url,
          source:       'REDDIT',
          source_name:  `r/${sub}`,
          content:      p.selftext || null,
          authors:      p.author ? [p.author] : [],
          published_at: p.created_utc ? new Date(p.created_utc * 1000) : null,
        });
      }
    } catch (err) {
      console.error(`Reddit fetch failed for r/${sub}:`, err.message);
    }
  }

  return articles;
}

export async function fetchAllFeeds() {
  const results = await Promise.allSettled([
    fetchRSSFeeds(),
    fetchArxivArticles(),
    fetchHackerNewsArticles(),
    fetchRedditArticles(),
  ]);

  const [rssResult, arxivResult, hnResult, redditResult] = results;

  const counts = { rss: 0, arxiv: 0, hackernews: 0, reddit: 0 };
  const allArticles = [];

  if (rssResult.status === 'fulfilled')       { allArticles.push(...rssResult.value);       counts.rss       = rssResult.value.length; }
  if (arxivResult.status === 'fulfilled')     { allArticles.push(...arxivResult.value);     counts.arxiv     = arxivResult.value.length; }
  if (hnResult.status === 'fulfilled')        { allArticles.push(...hnResult.value);        counts.hackernews = hnResult.value.length; }
  if (redditResult.status === 'fulfilled')    { allArticles.push(...redditResult.value);    counts.reddit    = redditResult.value.length; }

  // Deduplicate by URL before inserting
  const seen = new Set();
  const unique = allArticles.filter(a => {
    if (!a.url || seen.has(a.url)) return false;
    seen.add(a.url);
    return true;
  });

  let newCount = 0;
  for (const article of unique) {
    const inserted = await Article.create(article);
    if (inserted) newCount++;
  }

  return { total: unique.length, new: newCount, sources: counts };
}
