import type { Article, ArticleCategory, EventFilterCategory, EventReport } from '../types/editorial';

export function filterEventsByCategory(
  events: EventReport[],
  filter: EventFilterCategory,
): EventReport[] {
  if (filter === 'All') return events;
  return events.filter((event) => event.filterGroup === filter);
}

export function filterArticlesByCategory(
  articles: Article[],
  filter: 'All' | ArticleCategory,
): Article[] {
  if (filter === 'All') return articles;
  return articles.filter((article) => article.category === filter);
}
