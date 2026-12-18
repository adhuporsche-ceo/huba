import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EVENT_REPORTS,
  INITIAL_REVIEWS,
  LATEST_ARTICLES,
} from '../data/editorialData';
import {
  calculateRatingSummary,
  createReview,
  filterArticlesByCategory,
  filterEventsByCategory,
  toggleHelpfulVote,
  validateReviewInput,
} from './reviews';

test('validateReviewInput rejects empty or invalid inputs and accepts valid submissions', () => {
  const invalid = validateReviewInput({
    name: 'A',
    roll: '!!',
    rating: 0,
    category: '',
    message: 'short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.roll);
  assert.ok(invalid.errors.rating);
  assert.ok(invalid.errors.category);
  assert.ok(invalid.errors.message);

  const valid = validateReviewInput({
    name: 'Devika S.',
    roll: '24cs042',
    rating: 5,
    category: 'Event Experience',
    message: 'Very insightful editorial coverage and clear structure.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('createReview trims fields and uppercases roll number', () => {
  const review = createReview(
    {
      name: '  Devika S. ',
      roll: ' 24cs042 ',
      rating: 5,
      category: 'Content Quality',
      message: '  Great issue! ',
    },
    'rev-test',
    '2026-10-16T12:00:00Z',
  );
  assert.equal(review.id, 'rev-test');
  assert.equal(review.name, 'Devika S.');
  assert.equal(review.roll, '24CS042');
  assert.equal(review.helpfulCount, 0);
  assert.equal(review.isHelpfulVoted, false);
});

test('calculateRatingSummary preserves baseline and updates accurately when reviews are prepended', () => {
  const baseSummary = calculateRatingSummary(INITIAL_REVIEWS);
  assert.equal(baseSummary.count, 24);
  assert.equal(baseSummary.average, '4.8');

  const newReview = createReview(
    {
      name: 'Arjun K.',
      roll: '23CS210',
      rating: 1,
      category: 'Visual Experience',
      message: 'Needs slightly larger mobile captions.',
    },
    'rev-new',
  );
  const updatedSummary = calculateRatingSummary([newReview, ...INITIAL_REVIEWS]);
  // (24 * 4.8 + 1) / 25 = 116.2 / 25 = 4.648 -> 4.6
  assert.equal(updatedSummary.count, 25);
  assert.equal(updatedSummary.average, '4.6');
});

test('toggleHelpfulVote increments and decrements helpful count idempotently', () => {
  const firstId = INITIAL_REVIEWS[0].id;
  const initialCount = INITIAL_REVIEWS[0].helpfulCount;

  const voted = toggleHelpfulVote(INITIAL_REVIEWS, firstId);
  assert.equal(voted[0].helpfulCount, initialCount + 1);
  assert.equal(voted[0].isHelpfulVoted, true);

  const unvoted = toggleHelpfulVote(voted, firstId);
  assert.equal(unvoted[0].helpfulCount, initialCount);
  assert.equal(unvoted[0].isHelpfulVoted, false);
});

test('filterEventsByCategory and filterArticlesByCategory return expected subsets', () => {
  assert.equal(filterEventsByCategory(EVENT_REPORTS, 'All').length, 4);
  assert.equal(filterEventsByCategory(EVENT_REPORTS, 'Cybersecurity').length, 2);
  assert.equal(filterEventsByCategory(EVENT_REPORTS, 'Academic Excellence').length, 1);
  assert.equal(filterEventsByCategory(EVENT_REPORTS, 'Algorithms').length, 1);

  assert.equal(filterArticlesByCategory(LATEST_ARTICLES, 'All').length, 3);
  assert.equal(filterArticlesByCategory(LATEST_ARTICLES, 'Campus').length, 1);
  assert.equal(filterArticlesByCategory(LATEST_ARTICLES, 'Technology').length, 1);
  assert.equal(filterArticlesByCategory(LATEST_ARTICLES, 'Perspectives').length, 1);
});
