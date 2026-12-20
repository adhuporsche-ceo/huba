import type { Article, ArticleCategory } from '../types/editorial';

export const ALL_BLOG_CATEGORIES: ArticleCategory[] = [
  'Campus',
  'Lateral Immersion',
  'Technology',
  'Perspectives',
  'Artificial Intelligence',
  'Machine Learning',
  'Cybersecurity',
  'Data Structures and Algorithms',
  'Web Development',
  'Cloud Computing',
  'Internet of Things',
  'Blockchain',
  'Data Science',
  'Software Engineering',
];

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export function sanitizeMediaUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  return sanitizeExternalUrl(trimmed);
}

export interface TocItem {
  id: string;
  text: string;
}

export function extractTableOfContents(article: Article): TocItem[] {
  if (article.blocks && article.blocks.length > 0) {
    return article.blocks
      .filter((block) => block.type === 'heading' && block.text.trim().length > 0)
      .map((block, index) => ({
        id: `section-${block.id || index}`,
        text: block.text.trim(),
      }));
  }
  return [
    { id: 'article-overview', text: 'Overview' },
    { id: 'article-reflection', text: 'Editorial Reflection' },
  ];
}

export function rankArticlesLexical(
  articles: Article[],
  queryText: string,
  categoryFilter?: string,
): Article[] {
  const normalized = queryText.trim().toLowerCase();
  const tokens = normalized.split(/\s+/).filter((token) => token.length >= 2);

  return articles
    .filter((article) => {
      if (categoryFilter && categoryFilter !== 'All' && article.category !== categoryFilter) {
        return false;
      }
      if (!normalized) return true;
      const haystack = [
        article.title,
        article.excerpt,
        article.category,
        article.author,
        ...(article.tags ?? []),
        ...article.paragraphs,
        ...(article.blocks ?? []).map((block) => block.text),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized) || tokens.some((token) => haystack.includes(token));
    })
    .map((article) => {
      if (!normalized) return { article, score: 0 };
      let score = 0;
      const title = article.title.toLowerCase();
      const author = article.author.toLowerCase();
      const tags = (article.tags ?? []).map((tag) => tag.toLowerCase());
      const category = article.category.toLowerCase();

      if (title.includes(normalized)) score += 25;
      if (author.includes(normalized)) score += 15;
      if (category.includes(normalized)) score += 14;
      if (tags.some((tag) => tag.includes(normalized))) score += 12;

      for (const token of tokens) {
        if (title.includes(token)) score += 8;
        if (tags.some((tag) => tag.includes(token))) score += 5;
        if (article.excerpt.toLowerCase().includes(token)) score += 4;
        if (author.includes(token)) score += 4;
      }
      return { article, score };
    })
    .sort((a, b) => b.score - a.score)
    .map(({ article }) => article);
}

export function getRelatedArticles(
  current: Article,
  allArticles: Article[],
  limitCount = 3,
): Article[] {
  const currentTags = new Set((current.tags ?? []).map((tag) => tag.toLowerCase()));
  return allArticles
    .filter((candidate) => candidate.id !== current.id)
    .map((candidate) => {
      let score = candidate.category === current.category ? 10 : 0;
      for (const tag of candidate.tags ?? []) {
        if (currentTags.has(tag.toLowerCase())) score += 5;
      }
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limitCount)
    .map(({ candidate }) => candidate);
}
