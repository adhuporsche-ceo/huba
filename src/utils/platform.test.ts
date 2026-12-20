import assert from 'node:assert/strict';
import test from 'node:test';
import { FEATURED_STORY, LATEST_ARTICLES } from '../data/editorialData';
import {
  extractTableOfContents,
  getRelatedArticles,
  rankArticlesLexical,
  sanitizeExternalUrl,
} from './platform';

test('extractTableOfContents reads headings and provides a legacy fallback', () => {
  assert.deepEqual(extractTableOfContents(FEATURED_STORY), [
    { id: 'article-overview', text: 'Overview' },
    { id: 'article-reflection', text: 'Editorial Reflection' },
  ]);

  const articleWithHeadings = {
    ...FEATURED_STORY,
    blocks: [{ id: 'intro', type: 'heading' as const, text: 'Introduction' }],
  };
  assert.deepEqual(extractTableOfContents(articleWithHeadings), [
    { id: 'section-intro', text: 'Introduction' },
  ]);
});

test('rankArticlesLexical prioritizes title and tag matches', () => {
  const articles = [
    ...LATEST_ARTICLES,
    {
      ...FEATURED_STORY,
      id: 'kubernetes',
      title: 'Zero-Trust Kubernetes Networking',
      tags: ['Kubernetes', 'Cybersecurity'],
    },
  ];

  const ranked = rankArticlesLexical(articles, 'Kubernetes');
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].id, 'kubernetes');
});

test('getRelatedArticles ranks category and tag matches', () => {
  const related = getRelatedArticles(FEATURED_STORY, [FEATURED_STORY, ...LATEST_ARTICLES], 2);
  assert.equal(related.length, 2);
  assert.ok(related.every((article) => article.id !== FEATURED_STORY.id));
});

test('sanitizeExternalUrl rejects unsafe protocols', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalUrl('https://github.com/kct'), 'https://github.com/kct');
});
