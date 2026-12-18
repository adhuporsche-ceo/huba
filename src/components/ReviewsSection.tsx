import { useState, type FormEvent, type RefObject } from 'react';
import { REVIEW_CATEGORIES } from '../data/editorialData';
import type { RatingSummary, Review, ReviewInput } from '../types/editorial';
import { validateReviewInput } from '../utils/reviews';

interface ReviewsSectionProps {
  reviews: Review[];
  ratingSummary: RatingSummary;
  onAddReview: (input: ReviewInput) => void;
  onToggleHelpful: (reviewId: string) => void;
  nameInputRef: RefObject<HTMLInputElement | null>;
}

const STAR_OPTIONS = [1, 2, 3, 4, 5];

export function ReviewsSection({
  reviews,
  ratingSummary,
  onAddReview,
  onToggleHelpful,
  nameInputRef,
}: ReviewsSectionProps) {
  const [name, setName] = useState('');
  const [roll, setRoll] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof ReviewInput, string>>>({});
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input: ReviewInput = {
      name,
      roll,
      rating,
      category,
      message,
    };
    const validation = validateReviewInput(input);
    if (!validation.valid) {
      setErrors(validation.errors);
      setStatusMessage('Please complete the highlighted fields before submitting.');
      return;
    }

    onAddReview(input);
    setName('');
    setRoll('');
    setRating(0);
    setHoverRating(0);
    setCategory('');
    setMessage('');
    setErrors({});
    setStatusMessage('Thank you — your review has been added.');
  };

  const [starFilter, setStarFilter] = useState<'all' | '5' | '4' | '3-or-less'>('all');

  const activeStarPreview = hoverRating || rating;
  const totalReviews = Math.max(1, reviews.length);
  const starDistribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    const pct = Math.round((count / totalReviews) * 100);
    return { star, count, pct };
  });

  const filteredReviews = reviews.filter((review) => {
    if (starFilter === '5') return review.rating === 5;
    if (starFilter === '4') return review.rating === 4;
    if (starFilter === '3-or-less') return review.rating <= 3;
    return true;
  });

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="mx-auto max-w-6xl scroll-mt-16 border-t border-[#E8E5DF] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#666666]">
            Community feedback
          </p>
          <h2
            id="reviews-title"
            className="mt-2 font-serif text-3xl font-normal text-[#171717] sm:text-4xl"
          >
            Reviews &amp; Ratings
          </h2>
        </div>

        <div className="flex items-baseline gap-3">
          <strong
            id="average-rating"
            data-testid="average-rating"
            className="font-serif text-4xl font-normal leading-none tabular-nums text-[#171717]"
          >
            {ratingSummary.average}
          </strong>
          <span
            id="rating-count"
            data-testid="rating-count"
            className="text-xs tabular-nums text-[#666666]"
          >
            Based on {ratingSummary.count} reviews
          </span>
        </div>
      </div>

      {/* Editorial Rating Distribution & Filter Strip */}
      <div className="mt-6 flex flex-col gap-5 border border-[#E8E5DF] bg-[#FBF9F5]/80 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid flex-1 grid-cols-5 gap-3 sm:max-w-lg">
          {starDistribution.map(({ star, count, pct }) => (
            <div key={star} className="space-y-1">
              <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-[#525252]">
                <span>{star}★</span>
                <span>{count}</span>
              </div>
              <div className="h-[3px] w-full bg-[#E8E5DF]" aria-hidden="true">
                <div
                  className="h-full bg-[#171717] transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div role="group" aria-label="Filter reviews by rating" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: 'All Ratings' },
              { id: '5', label: '5 ★' },
              { id: '4', label: '4 ★' },
              { id: '3-or-less', label: '3 ★ & below' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStarFilter(opt.id)}
              aria-pressed={starFilter === opt.id}
              className={`min-h-[34px] border px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                starFilter === opt.id
                  ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                  : 'border-[#E8E5DF] bg-[#FFFEFA] text-[#525252] hover:border-[#171717] hover:text-[#171717]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div
          id="review-list"
          data-testid="review-list"
          className="divide-y divide-[#E8E5DF] border-t border-[#E8E5DF] lg:col-span-7"
        >
          {filteredReviews.length === 0 ? (
            <p className="py-6 text-sm text-[#666666]">No reviews match the selected rating filter.</p>
          ) : (
            filteredReviews.map((review) => (
              <article key={review.id} className="py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-lg font-normal text-[#171717]">
                    {review.name}{' '}
                    <span className="ml-1.5 font-mono text-xs text-[#666666]">
                      Roll No. {review.roll}
                    </span>
                  </h3>
                  <span
                    className="text-sm tracking-[0.1em] text-[#171717]"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-[#525252]">{review.message}</p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#666666]">
                  <span>{review.category}</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onToggleHelpful(review.id)}
                    aria-pressed={Boolean(review.isHelpfulVoted)}
                    aria-label={`Mark review by ${review.name} helpful, currently ${review.helpfulCount}`}
                    className={`min-h-[36px] border-b pb-0.5 text-xs tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717] ${
                      review.isHelpfulVoted
                        ? 'border-[#171717] font-medium text-[#171717]'
                        : 'border-[#D8D3C8] text-[#666666] hover:border-[#171717] hover:text-[#171717]'
                    }`}
                  >
                    Helpful · {review.helpfulCount}
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        <form
          id="review-form"
          onSubmit={handleSubmit}
          noValidate
          className="h-fit border border-[#E8E5DF] bg-[#F7F4EE]/75 p-5 sm:p-7 lg:col-span-5"
        >
          <h3 className="font-serif text-2xl font-normal text-[#171717]">Share your review</h3>
          <p className="mt-1 text-xs text-[#666666]">
            Your feedback shapes future issues and event coverage.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="review-name"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Name
              </label>
              <input
                ref={nameInputRef}
                id="review-name"
                name="name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Your name"
                aria-invalid={Boolean(errors.name)}
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2.5 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-[#991B1B]" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="review-roll"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Roll Number
              </label>
              <input
                id="review-roll"
                name="roll"
                type="text"
                value={roll}
                onChange={(e) => {
                  setRoll(e.target.value);
                  if (errors.roll) setErrors((prev) => ({ ...prev, roll: undefined }));
                }}
                placeholder="Example: 23CS101"
                aria-invalid={Boolean(errors.roll)}
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2.5 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
              />
              {errors.roll && (
                <p className="mt-1 text-xs text-[#991B1B]" role="alert">
                  {errors.roll}
                </p>
              )}
            </div>

            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]">
                Rating
              </span>
              <div
                role="radiogroup"
                aria-label="Choose a star rating"
                className="mt-1.5 flex items-center gap-1"
              >
                {STAR_OPTIONS.map((starValue) => {
                  const isFilled = starValue <= activeStarPreview;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      role="radio"
                      aria-checked={rating === starValue}
                      aria-label={`${starValue} ${starValue === 1 ? 'star' : 'stars'}`}
                      onMouseEnter={() => setHoverRating(starValue)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => {
                        setRating(starValue);
                        if (errors.rating) setErrors((prev) => ({ ...prev, rating: undefined }));
                      }}
                      className={`inline-flex h-11 w-11 items-center justify-center font-serif text-2xl transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] ${
                        isFilled ? 'text-[#171717]' : 'text-[#C6C1B8]'
                      }`}
                    >
                      ★
                    </button>
                  );
                })}
                {rating > 0 && (
                  <span className="ml-2 text-xs tabular-nums text-[#525252]">{rating} / 5</span>
                )}
              </div>
              {errors.rating && (
                <p className="mt-1 text-xs text-[#991B1B]" role="alert">
                  {errors.rating}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="review-category"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Review Category
              </label>
              <select
                id="review-category"
                name="category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
                }}
                aria-invalid={Boolean(errors.category)}
                className="mt-1.5 min-h-[44px] w-full border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2.5 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
              >
                <option value="">Choose a category</option>
                {REVIEW_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-xs text-[#991B1B]" role="alert">
                  {errors.category}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="review-message"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]"
              >
                Review
              </label>
              <textarea
                id="review-message"
                name="message"
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                placeholder="Write your feedback..."
                aria-invalid={Boolean(errors.message)}
                className="mt-1.5 w-full resize-y border border-[#D8D3C8] bg-[#FFFEFA] px-3 py-2.5 text-sm text-[#171717] placeholder:text-[#8A857C] focus:border-[#171717] focus:outline-none"
              />
              {errors.message && (
                <p className="mt-1 text-xs text-[#991B1B]" role="alert">
                  {errors.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center border border-[#171717] bg-[#171717] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#FFFEFA] transition-colors duration-150 hover:bg-transparent hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] sm:w-auto"
            >
              Submit Review
            </button>

            <p id="review-status" role="status" className="min-h-[20px] text-xs text-[#525252]">
              {statusMessage}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
