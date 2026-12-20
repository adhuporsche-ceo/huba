import { ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Article, ArticleCategory } from '../types/editorial';
import { ALL_BLOG_CATEGORIES } from '../utils/platform';
import { filterArticlesByCategory } from '../utils/contentFilters';
import { EditorialImage } from './EditorialImage';
import { useScrollReveal } from './useScrollReveal';
import './BlogMotion.css';

interface ArticlesSectionProps {
  articles: Article[];
  onReadArticle: (article: Article) => void;
}

export function ArticlesSection({ articles, onReadArticle }: ArticlesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | ArticleCategory>('All');
  const sectionRef = useRef<HTMLElement>(null);

  const visibleArticles = filterArticlesByCategory(articles, activeCategory);
  const revealKey = `${activeCategory}:${visibleArticles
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
            Latest articles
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
            {visibleArticles.map((article, index) => (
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
                  <span className="text-xs text-[#666666]">{article.author}</span>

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
            ))}
        </div>
      )}
    </section>
  );
}
