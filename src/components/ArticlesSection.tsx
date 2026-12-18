import { ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Article, ArticleCategory, StudentProfile } from '../types/editorial';
import { ALL_BLOG_CATEGORIES } from '../utils/platform';
import { filterArticlesByCategory } from '../utils/reviews';
import { EditorialImage } from './EditorialImage';
import { useScrollReveal } from './useScrollReveal';
import './BlogMotion.css';

interface ArticlesSectionProps {
  articles: Article[];
  authors?: StudentProfile[];
  onReadArticle: (article: Article) => void;
  onOpenAuthor?: (author: StudentProfile) => void;
}

const ARTICLE_FILTERS: Array<'All' | ArticleCategory> = [
  'All',
  'Campus',
  'Technology',
  'Perspectives',
];

export function ArticlesSection({
  articles,
  authors = [],
  onReadArticle,
  onOpenAuthor,
}: ArticlesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | ArticleCategory>('All');
  const [feedMode, setFeedMode] = useState<'latest' | 'trending'>('latest');
  const sectionRef = useRef<HTMLElement>(null);

  const categoryFiltered = filterArticlesByCategory(articles, activeCategory);
  const visibleArticles =
    feedMode === 'trending'
      ? [...categoryFiltered].sort(
          (a, b) =>
            (b.likesCount ?? 0) * 3 +
            (b.views ?? 0) -
            ((a.likesCount ?? 0) * 3 + (a.views ?? 0)),
        )
      : categoryFiltered;
  const revealKey = `${activeCategory}:${feedMode}:${visibleArticles
    .map((article) => article.id)
    .join('|')}`;

  useScrollReveal(sectionRef, revealKey);

  return (
    <section
      ref={sectionRef}
      id="articles"
      aria-labelledby="latest-title"
      className="inkline-blog-motion inkline-articles-motion mx-auto max-w-6xl scroll-mt-16 border-t border-[#E8E5DF] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div
        data-blog-reveal
        style={{ '--blog-reveal-order': 0 } as CSSProperties}
        className="flex flex-col gap-4 border-b border-[#E8E5DF] pb-4 lg:flex-row lg:items-end lg:justify-between"
      >
        <div>
          <h2
            id="latest-title"
            className="font-serif text-2xl font-normal text-[#171717] sm:text-3xl"
          >
            {feedMode === 'trending' ? 'Trending articles' : 'Latest articles'}
          </h2>
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-[#666666]">
            Fresh from the editorial desk ·{' '}
            <span className="font-mono tabular-nums text-[#525252]">
              {visibleArticles.length} {visibleArticles.length === 1 ? 'article' : 'articles'}
            </span>
          </p>
        </div>

        <div
          data-blog-reveal
          style={{ '--blog-reveal-order': 1 } as CSSProperties}
          className="inkline-article-controls flex flex-wrap items-center gap-2"
        >
          <div role="group" aria-label="Sort articles feed" className="flex border border-[#E8E5DF]">
            <button
              type="button"
              onClick={() => setFeedMode('latest')}
              className={`min-h-[38px] px-3 text-xs font-medium transition-colors duration-150 ${
                feedMode === 'latest'
                  ? 'bg-[#171717] text-[#FFFEFA]'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              Latest
            </button>
            <button
              type="button"
              onClick={() => setFeedMode('trending')}
              className={`min-h-[38px] border-l border-[#E8E5DF] px-3 text-xs font-medium ${
                feedMode === 'trending'
                  ? 'bg-[#171717] text-[#FFFEFA]'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              Trending
            </button>
          </div>

          <div role="group" aria-label="Filter articles by category" className="flex flex-wrap gap-2">
            {ARTICLE_FILTERS.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={isActive}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap border px-3.5 py-1.5 text-xs font-medium tracking-[0.06em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] ${
                    isActive
                      ? 'border-[#171717] bg-[#171717] text-[#FFFEFA]'
                      : 'border-[#E8E5DF] bg-transparent text-[#525252] hover:border-[#171717] hover:text-[#171717]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <select
            aria-label="Browse all CSE categories"
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value as 'All' | ArticleCategory)}
            className="min-h-[40px] border border-[#E8E5DF] bg-[#FFFEFA] px-3 py-1.5 text-xs font-medium text-[#525252] focus:border-[#171717] focus:outline-none"
          >
            <option value="All">All CSE Topics</option>
            {ALL_BLOG_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {visibleArticles.length === 0 ? (
        <p className="mt-8 border border-[#E8E5DF] bg-[#FBF9F5] p-6 text-sm text-[#525252]">
          No published articles in &ldquo;{activeCategory}&rdquo; yet.
        </p>
      ) : (
        <div
          key={revealKey}
          data-testid="articles-grid"
          className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
        >
          {visibleArticles.map((article, index) => {
            const authorProfile = authors.find(
              (a) => a.id === article.authorId || a.name === article.author,
            );
            return (
              <article
                key={article.id}
                id={article.category.toLowerCase()}
                data-blog-reveal
                style={{ '--blog-reveal-order': index } as CSSProperties}
                className="inkline-article-card group flex flex-col border-t border-[#E8E5DF] pt-5"
              >
                <EditorialImage
                  src={article.image}
                  alt={article.imageAlt}
                  fallbackTitle={article.title}
                  aspectClass="aspect-[4/3]"
                  className="inkline-article-card__image mb-4 border border-[#E8E5DF]"
                />

                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666] tabular-nums">
                  {article.category} · {article.readTime}
                  {typeof article.likesCount === 'number' && ` · ${article.likesCount} likes`}
                </p>
                <h3 className="mt-2 font-serif text-xl font-normal leading-snug text-[#171717] sm:text-[1.35rem]">
                  <button
                    type="button"
                    onClick={() => onReadArticle(article)}
                    className="text-left transition-colors duration-150 hover:text-[#525252] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
                  >
                    {article.title}
                  </button>
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#525252]">
                  {article.excerpt}
                </p>

                <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#E8E5DF] pt-3">
                  {authorProfile && onOpenAuthor ? (
                    <button
                      type="button"
                      onClick={() => onOpenAuthor(authorProfile)}
                      className="text-xs text-[#666666] underline decoration-[#D8D3C8] underline-offset-4 hover:text-[#171717] hover:decoration-[#171717]"
                    >
                      {article.author}
                    </button>
                  ) : (
                    <span className="text-xs text-[#666666]">{article.author}</span>
                  )}

                  <button
                    type="button"
                    onClick={() => onReadArticle(article)}
                    className="group/read inline-flex min-h-[40px] items-center gap-1.5 border-b border-[#171717] pb-0.5 text-sm font-medium text-[#171717] transition-opacity duration-150 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
                  >
                    <span>Read more</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover/read:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
