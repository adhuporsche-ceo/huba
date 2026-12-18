import {
  BASELINE_RATING_AVERAGE,
  BASELINE_REVIEW_COUNT,
  INITIAL_REVIEWS,
  REVIEW_CATEGORIES,
} from '../data/editorialData';
import type {
  Article,
  ArticleCategory,
  EventFilterCategory,
  EventReport,
  RatingSummary,
  Review,
  ReviewCategory,
  ReviewInput,
  ReviewValidationResult,
} from '../types/editorial';

export const REVIEWS_STORAGE_KEY = 'inkline_editorial_reviews_v1';

export function validateReviewInput(input: ReviewInput): ReviewValidationResult {
  const errors: ReviewValidationResult['errors'] = {};

  if (!input.name.trim()) {
    errors.name = 'Please enter your name.';
  } else if (input.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!input.roll.trim()) {
    errors.roll = 'Please enter your roll number.';
  } else if (!/^[A-Za-z0-9-]{3,20}$/.test(input.roll.trim())) {
    errors.roll = 'Enter a valid roll number (e.g., 23CS101).';
  }

  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    errors.rating = 'Please select a star rating between 1 and 5.';
  }

  if (!REVIEW_CATEGORIES.includes(input.category as ReviewCategory)) {
    errors.category = 'Please choose a review category.';
  }

  if (!input.message.trim()) {
    errors.message = 'Please write your feedback.';
  } else if (input.message.trim().length < 8) {
    errors.message = 'Review must be at least 8 characters long.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createReview(input: ReviewInput, id?: string, now?: string): Review {
  return {
    id: id ?? `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    roll: input.roll.trim().toUpperCase(),
    rating: input.rating,
    category: input.category as ReviewCategory,
    message: input.message.trim(),
    helpfulCount: 0,
    isHelpfulVoted: false,
    createdAt: now ?? new Date().toISOString(),
  };
}

export function calculateRatingSummary(
  reviews: Review[],
  baselineCount = BASELINE_REVIEW_COUNT,
  baselineAverage = BASELINE_RATING_AVERAGE,
  initialSeedCount = INITIAL_REVIEWS.length,
): RatingSummary {
  const addedReviews = reviews.slice(0, Math.max(0, reviews.length - initialSeedCount));
  const totalCount = baselineCount + addedReviews.length;
  const baselineTotalScore = baselineCount * baselineAverage;
  const addedScore = addedReviews.reduce((sum, item) => sum + item.rating, 0);
  const average = totalCount > 0 ? (baselineTotalScore + addedScore) / totalCount : 0;

  return {
    average: average.toFixed(1),
    count: totalCount,
  };
}

export function toggleHelpfulVote(reviews: Review[], reviewId: string): Review[] {
  return reviews.map((review) => {
    if (review.id !== reviewId) return review;
    const nextVoted = !review.isHelpfulVoted;
    return {
      ...review,
      isHelpfulVoted: nextVoted,
      helpfulCount: nextVoted ? review.helpfulCount + 1 : Math.max(0, review.helpfulCount - 1),
    };
  });
}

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

export function loadStoredReviews(): Review[] {
  if (typeof window === 'undefined') return INITIAL_REVIEWS;
  try {
    const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return INITIAL_REVIEWS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_REVIEWS;
    return parsed as Review[];
  } catch {
    return INITIAL_REVIEWS;
  }
}

export function saveStoredReviews(reviews: Review[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore quota or storage restriction errors cleanly
  }
}
