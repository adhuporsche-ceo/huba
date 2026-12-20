import assert from 'node:assert/strict';
import test from 'node:test';
import { EVENT_REPORTS, LATEST_ARTICLES } from '../data/editorialData';
import { filterArticlesByCategory, filterEventsByCategory } from './contentFilters';

test('filterEventsByCategory returns all events or the matching category', () => {
  assert.deepEqual(filterEventsByCategory(EVENT_REPORTS, 'All'), EVENT_REPORTS);
  const cybersecurityEvents = filterEventsByCategory(EVENT_REPORTS, 'Cybersecurity');
  assert.ok(cybersecurityEvents.length > 0);
  assert.ok(cybersecurityEvents.every((event) => event.filterGroup === 'Cybersecurity'));
});

test('filterArticlesByCategory returns all articles or the matching category', () => {
  assert.deepEqual(filterArticlesByCategory(LATEST_ARTICLES, 'All'), LATEST_ARTICLES);
  const campusArticles = filterArticlesByCategory(LATEST_ARTICLES, 'Campus');
  assert.ok(campusArticles.length > 0);
  assert.ok(campusArticles.every((article) => article.category === 'Campus'));
});
