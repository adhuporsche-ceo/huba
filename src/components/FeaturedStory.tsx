import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { Article, StudentProfile } from '../types/editorial';
import { EditorialImage } from './EditorialImage';
import { useScrollReveal } from './useScrollReveal';
import './BlogMotion.css';

interface FeaturedStoryProps {
  article: Article;
  authors?: StudentProfile[];
  onReadArticle: (article: Article) => void;
  onOpenAuthor?: (author: StudentProfile) => void;
}

export function FeaturedStory({
  article,
  authors = [],
  onReadArticle,
  onOpenAuthor,
}: FeaturedStoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef, article.id);

  const authorProfile = authors.find(
    (a) => a.id === article.authorId || a.name === article.author,
  );

  return (
    <section
      ref={sectionRef}
      id="featured-story"
      aria-labelledby="featured-title"
      className="inkline-blog-motion inkline-featured-motion mx-auto max-w-6xl scroll-mt-16 border-t border-[#E8E5DF] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div
        data-blog-reveal
        style={{ '--blog-reveal-order': 0 } as CSSProperties}
        className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E8E5DF] pb-3"
      >
        <h2
          id="featured-title"
          className="font-serif text-2xl font-normal text-[#171717] sm:text-3xl"
        >
          Featured story
        </h2>
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#666666]">
          Editor&apos;s pick
        </span>
      </div>

      <div
        key={article.id}
        className="mt-8 grid grid-cols-1 items-stretch gap-7 border border-[#E8E5DF] bg-[#FBF9F5]/60 p-4 sm:p-6 lg:grid-cols-12 lg:gap-9 lg:p-7"
      >
        <figure
          data-blog-reveal
          style={{ '--blog-reveal-order': 0 } as CSSProperties}
          className="inkline-featured-media group flex flex-col border border-[#E8E5DF] bg-[#FFFEFA] lg:col-span-7"
        >
          <EditorialImage
            src={article.image}
            alt={article.imageAlt}
            fallbackTitle={article.title}
            aspectClass="aspect-[4/3] lg:flex-1 lg:aspect-auto lg:min-h-[320px]"
            className="inkline-featured-image"
          />
          <figcaption className="border-t border-[#E8E5DF] bg-[#FFFEFA] px-4 py-2.5 font-serif text-xs italic leading-snug text-[#595959]">
            Fig. 01 — {article.imageAlt}
          </figcaption>
        </figure>

        <div
          data-blog-reveal
          style={{ '--blog-reveal-order': 1 } as CSSProperties}
          className="inkline-featured-copy flex flex-col justify-center lg:col-span-5"
        >
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666] tabular-nums">
            {article.category} · {article.readTime} · {article.publishedDate}
          </p>
          <h3 className="mt-3 text-balance font-serif text-3xl font-normal leading-[1.18] text-[#171717] sm:text-4xl">
            {article.title}
          </h3>
          <p className="mt-4 text-base leading-relaxed text-[#525252]">{article.excerpt}</p>
          <p className="mt-4 text-xs text-[#666666]">
            By{' '}
            {authorProfile && onOpenAuthor ? (
              <button
                type="button"
                onClick={() => onOpenAuthor(authorProfile)}
                className="font-medium text-[#171717] underline decoration-[#D8D3C8] underline-offset-4 hover:decoration-[#171717]"
              >
                {article.author}
              </button>
            ) : (
              <span className="font-medium text-[#171717]">{article.author}</span>
            )}{' '}
            · {article.authorRole}
          </p>

          {(typeof article.views === 'number' || typeof article.likesCount === 'number') && (
            <p className="mt-2 font-mono text-[11px] text-[#666666] tabular-nums">
              {typeof article.views === 'number' ? `${article.views} views` : ''}
              {typeof article.views === 'number' && typeof article.likesCount === 'number'
                ? ' · '
                : ''}
              {typeof article.likesCount === 'number' ? `${article.likesCount} likes` : ''}
            </p>
          )}

          <div className="mt-6">
            <button
              type="button"
              onClick={() => onReadArticle(article)}
              className="group/cta inline-flex min-h-[44px] items-center gap-2 border-b border-[#171717] pb-1 text-sm font-medium text-[#171717] transition-opacity duration-150 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
            >
              <span>Read the story</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover/cta:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
